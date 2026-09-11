from __future__ import annotations

import contextlib
import copy
import io
import json
import os
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path

from scripts.catalogue_sources import (CONFIG, PORTAL_LOCK_URL, base_url, digest, pinned_url,
                                      read_snapshot, release_url, resolve_snapshot)
from scripts.constraint_rules import constraint_observations
from scripts.fetch_catalogues import activate_snapshot
from scripts.navigator import candidate_summary, main, search_catalogues, validate_profile, write_json
from scripts.schema_checks import decode_json, validate_schema

FIXTURES = Path(__file__).parent / 'fixtures'
PATHS = {'foundation_models': FIXTURES / 'foundation.json',
         'autonomous_agents': FIXTURES / 'autonomous.json', 'coding_agents': FIXTURES / 'coding.json'}


def profile():
    return json.loads((FIXTURES / 'query-profile.json').read_text())


def encode(value):
    return (json.dumps(value, sort_keys=True) + '\n').encode()


def bundle(version='1.0.0'):
    """Synthetic public-release transport with real sidecar shapes, no network."""
    payloads, entries = {}, []
    for index, config in CONFIG.items():
        records = json.loads(PATHS[index].read_text())
        data = encode(records)
        schema = {'$id': base_url(index) + 'schema.json', 'type': 'array',
                  'items': {'type': 'object', 'required': ['id', 'name'],
                            'properties': {'id': {'type': 'string'}, 'name': {'type': 'string', 'minLength': 1}}}}
        schema_bytes = encode(schema)
        metadata = {'@id': base_url(index), 'schema:version': version,
                    'dct:modified': {'@value': '2026-09-11'},
                    'prov:wasGeneratedBy': {'@id': release_url(index, version)},
                    'dcat:distribution': [
                        {'dcat:downloadURL': {'@id': base_url(index) + name},
                         'spdx:checksum': {'spdx:checksumValue': digest(content)}}
                        for name, content in [(config['file'], data), ('schema.json', schema_bytes)]]}
        for name, content in [(config['file'], data), ('schema.json', schema_bytes), ('metadata.jsonld', encode(metadata))]:
            payloads[pinned_url(index, version, name)] = content
        if index == 'foundation_models':
            held = {'record_count': 1, 'entries': [{'record': {'id': 'bfm-held-fixture', 'name': 'Held fixture'},
                                                 'review': {'reason': 'Artifact unavailable', 'reconsider_when': 'Artifact released'}}]}
            payloads[pinned_url(index, version, 'records_under_review.json')] = encode(held)
            payloads[pinned_url(index, version, 'records_under_review.schema.json')] = encode({'type': 'object'})
        if index == 'autonomous_agents':
            payloads[pinned_url(index, version, 'deprecated_ids.json')] = encode([
                {'id': 'asa-retired-fixture', 'reason': 'Duplicate identity', 'replacement_id': 'asa-cell-workflow'}])
        entries.append({'id': base_url(index), 'version': version, 'updated': '2026-09-11',
                        'record_count': len(records), 'data_distribution': base_url(index) + config['file'], 'sha256': digest(data)})
    payloads[PORTAL_LOCK_URL] = encode({'lock_version': 1, 'generated': '2026-09-11', 'catalogs': entries})
    return payloads


def observations(index, row, **overrides):
    constraints = dict(profile()['constraints'], **overrides)
    return {item['criterion']: item for item in constraint_observations(index, row, constraints)}


class ConstraintTests(unittest.TestCase):
    def test_open_data_is_not_software_licence_evidence(self):
        self.assertEqual(observations('autonomous_agents', {'access': 'open-data'})['open_source_required']['state'], 'unknown')
        self.assertEqual(observations('autonomous_agents', {'access': 'open-source'})['open_source_required']['state'], 'supportive')

    def test_source_available_overrides_open_core_label(self):
        row = {'openness': 'open-core', 'software_license': 'FSL-1.1-MIT', 'license_status': 'source-available'}
        self.assertEqual(observations('coding_agents', row)['open_source_required']['state'], 'conflicting')

    def test_any_licence_name_is_not_enough(self):
        row = {'openness': 'commercial', 'software_license': 'Proprietary licence'}
        self.assertEqual(observations('coding_agents', row)['open_source_required']['state'], 'unknown')

    def test_foundation_access_prose_does_not_set_software_licence(self):
        row = {'status': 'Open code + weights', 'noncommercial': True}
        self.assertEqual(observations('foundation_models', row)['open_source_required']['state'], 'unknown')

    def test_cloud_backed_local_interface_is_conditional(self):
        row = {'runs_locally': True, 'backend_dependent': True, 'data_handling': 'local'}
        self.assertEqual(observations('coding_agents', row)['must_run_locally']['state'], 'conditional')
        row.update(backend_dependent=False, data_handling='no-train')
        self.assertEqual(observations('coding_agents', row)['must_run_locally']['state'], 'conditional')
        row.update(data_handling='local')
        self.assertEqual(observations('coding_agents', row)['must_run_locally']['state'], 'supportive')

    def test_explicitly_nonlocal_is_conflicting(self):
        self.assertEqual(observations('coding_agents', {'runs_locally': False})['must_run_locally']['state'], 'conflicting')

    def test_unknown_data_handling_is_not_resolved_by_configuration_flag(self):
        row = {'data_handling': 'unknown', 'suitability': {'personal': 'cfg'}}
        self.assertEqual(observations('coding_agents', row, intended_data_classification='personal')['intended_data_classification']['state'], 'unknown')

    def test_suitability_conflict_remains_visible_even_with_unknown_handling(self):
        row = {'data_handling': 'unknown', 'suitability': {'special': 'no'}}
        self.assertEqual(observations('coding_agents', row, intended_data_classification='special_category')['intended_data_classification']['state'], 'conflicting')

    def test_anonymization_is_not_assumed(self):
        self.assertEqual(observations('coding_agents', {}, intended_data_classification='anonymized')['intended_data_classification']['state'], 'unknown')

    def test_all_requested_constraints_have_evidence_or_unknown(self):
        result = observations('coding_agents', {'pricing': 'Free tier', 'notes': 'No account needed'})
        self.assertEqual(set(result), set(profile()['constraints']))
        for key in ['available_compute', 'max_cost_eur', 'account_allowed', 'paid_services_allowed']:
            self.assertEqual(result[key]['state'], 'unknown')
            self.assertTrue(result[key]['next_check'])

    def test_false_requirement_does_not_become_opposite_requirement(self):
        result = observations('coding_agents', {}, must_run_locally=False, open_source_required=False,
                              account_allowed=True, paid_services_allowed=True, max_cost_eur=None, available_compute=[])
        for key in ['must_run_locally', 'open_source_required', 'account_allowed', 'paid_services_allowed', 'max_cost_eur', 'available_compute']:
            self.assertEqual(result[key]['state'], 'not_requested')

    def test_summary_preserves_false_and_unknown_qualifications(self):
        row = {'id': 'rca-test', 'name': 'Test', 'data_handling': 'unknown', 'backend_dependent': False,
               'license_status': 'source-available', 'data_handling_note': 'Unresolved', 'suitability': {'personal': 'no'}}
        fields = candidate_summary('coding_agents', row)['catalogue_fields']
        self.assertIs(fields['backend_dependent'], False)
        self.assertEqual(fields['data_handling_note'], 'Unresolved')
        self.assertEqual(fields['suitability']['personal'], 'no')


class DiscoveryTests(unittest.TestCase):
    def test_generic_question_words_are_not_presented_as_compiled_term_matches(self):
        query = profile()
        query['search'].update(domain_terms=['unlisted domain'], outcome_terms=['unlisted outcome'], synonyms=[])
        result = search_catalogues(query, PATHS)
        self.assertGreater(result['summary']['returned_records'], 0)
        for candidates in result['results_by_index'].values():
            self.assertTrue(all(c['match_basis'] == 'original_wording_only' for c in candidates))
        for diagnostics in result['diagnostics_by_index'].values():
            self.assertEqual(diagnostics['match_basis_counts']['curated_terms'], 0)

    def test_search_does_not_make_network_requests(self):
        with patch('urllib.request.urlopen', side_effect=AssertionError('Unexpected network request')):
            search_catalogues(profile(), PATHS)

    def test_alias_only_match_in_all_indexes(self):
        with tempfile.TemporaryDirectory() as dirname:
            paths = {}
            for index, path in PATHS.items():
                rows = json.loads(path.read_text())
                rows[1]['aliases'] = ['Xylophone Navigator Alias']
                paths[index] = Path(dirname) / path.name
                paths[index].write_bytes(encode(rows))
            query = profile()
            query['research_need'] = 'Find Xylophone Navigator Alias.'
            query['search'].update(domain_terms=['Xylophone Navigator Alias'], outcome_terms=['unlisted operation'], synonyms=[])
            result = search_catalogues(query, paths)
            for candidates in result['results_by_index'].values():
                match = next(item for item in candidates if item['catalogue_fields'].get('aliases'))
                self.assertTrue(any('aliases' in term['fields'] for term in match['matched_terms']))

    def test_explicit_candidate_exclusion_is_explained(self):
        query = profile()
        query['search'].update(explicit_candidate_ids=['bfm-molecule-generator'], excluded_terms=['molecule'])
        result = search_catalogues(query, PATHS)
        disposition = result['nomination_dispositions'][0]
        self.assertEqual(disposition['state'], 'excluded')
        self.assertEqual(disposition['excluded_terms_matched'], ['molecule'])

    def test_missing_required_term_is_explained(self):
        query = profile()
        query['search'].update(explicit_candidate_ids=['bfm-molecule-generator'], required_terms=['nonexistent-constraint'])
        result = search_catalogues(query, PATHS)
        self.assertTrue(result['summary']['zero_results'])
        self.assertEqual(result['nomination_dispositions'][0]['required_terms_missing'], ['nonexistent-constraint'])

    def test_nominations_below_limit_are_reported(self):
        query = profile()
        query['search']['explicit_candidate_ids'] = ['bfm-cell-encoder', 'bfm-molecule-generator']
        result = search_catalogues(query, PATHS, limit_per_index=1)
        self.assertEqual({x['state'] for x in result['nomination_dispositions']}, {'returned', 'below_display_limit'})
        self.assertEqual(len(result['diagnostics_by_index']['foundation_models']['below_display_limit']), 1)

    def test_benchmark_role_is_not_agent_or_model(self):
        for index, fields in [('foundation_models', {'modality': 'benchmark'}), ('autonomous_agents', {'autonomy': 'B'})]:
            row = {'id': CONFIG[index]['prefix'] + 'benchmark', 'name': 'Benchmark', **fields}
            self.assertEqual(candidate_summary(index, row)['role'], 'benchmark')

    def test_conflicting_constraint_does_not_silently_exclude(self):
        query = profile()
        query['search']['explicit_candidate_ids'] = ['rca-cloud-completion']
        result = search_catalogues(query, PATHS)
        row = next(r for r in result['results_by_index']['coding_agents'] if r['candidate_id'] == 'rca-cloud-completion')
        self.assertTrue(any(o['state'] == 'conflicting' for o in row['constraint_observations']))
        self.assertFalse(result['method']['constraint_observations_filter_candidates'])


class ProfileContractTests(unittest.TestCase):
    def test_schema_limits_are_enforced_by_runtime(self):
        for field, value in [('success_criteria', ['ok']), ('domain', ['biology ' * 20]), ('intended_outputs', ['x' * 241]), ('non_goals', ['no'])]:
            with self.subTest(field=field):
                query = profile(); query[field] = value
                with self.assertRaises(ValueError):
                    validate_profile(query)

    def test_budget_basis_is_optional_but_closed(self):
        query = profile()
        validate_profile(query)
        query['constraints']['cost_basis'] = 'per_trial'
        validate_profile(query)
        query['constraints']['cost_basis'] = 'unbounded'
        with self.assertRaises(ValueError):
            validate_profile(query)

    def test_nonfinite_budgets_are_rejected(self):
        for amount in [float('nan'), float('inf'), True]:
            query = profile(); query['constraints']['max_cost_eur'] = amount
            with self.assertRaises(ValueError):
                validate_profile(query)
        for text in [b'{"amount": NaN}', b'{"amount": 1e999}']:
            with self.assertRaises(ValueError):
                decode_json(text)

    def test_numeric_zero_is_not_confirmation_false(self):
        for key in ['contains_secrets', 'contains_real_data', 'researcher_confirmed']:
            query = profile(); query[key] = 0 if key != 'researcher_confirmed' else 1
            with self.assertRaises(ValueError):
                validate_profile(query)

    def test_bad_ids_and_blank_strings_are_rejected(self):
        for replacement in [['bfm-INVALID'], ['bfm--broken'], ['bfm-']]:
            query = profile(); query['search']['explicit_candidate_ids'] = replacement
            with self.assertRaises(ValueError): validate_profile(query)
        query = profile(); query['success_criteria'] = ['    ']
        with self.assertRaises(ValueError): validate_profile(query)

    def test_unknown_schema_keyword_cannot_be_ignored_in_unused_property(self):
        with self.assertRaisesRegex(ValueError, 'Unsupported schema keywords'):
            validate_schema({}, {'type': 'object', 'properties': {'unused': {'oneOf': []}}})

    def test_external_schema_reference_does_not_fetch(self):
        with self.assertRaisesRegex(ValueError, 'Only local'):
            validate_schema({}, {'$ref': 'https://example.org/schema.json'})

    def test_json_schema_boolean_number_and_unique_semantics(self):
        with self.assertRaises(ValueError): validate_schema(1, {'enum': [True]})
        with self.assertRaises(ValueError): validate_schema([1, 1.0], {'uniqueItems': True})
        validate_schema([1, True], {'uniqueItems': True})


class SnapshotTests(unittest.TestCase):
    def test_manifest_cannot_redirect_downloads_to_an_arbitrary_source(self):
        with tempfile.TemporaryDirectory() as dirname:
            payloads = bundle(); lock = json.loads(payloads[PORTAL_LOCK_URL])
            lock['catalogs'][0]['data_distribution'] = 'https://example.org/arbitrary.json'
            payloads[PORTAL_LOCK_URL] = encode(lock)
            with self.assertRaisesRegex(ValueError, 'unexpected distribution URL'):
                activate_snapshot(Path(dirname), fetch=payloads.__getitem__)

    def test_malformed_metadata_preserves_previous_snapshot(self):
        with tempfile.TemporaryDirectory() as dirname:
            cache = Path(dirname); activate_snapshot(cache, fetch=bundle().__getitem__)
            previous = (cache / 'current.json').read_bytes(); payloads = bundle('1.1.0')
            key = pinned_url('foundation_models', '1.1.0', 'metadata.jsonld')
            metadata = json.loads(payloads[key]); metadata['dct:modified'] = 'wrong shape'
            payloads[key] = encode(metadata)
            with self.assertRaises(ValueError): activate_snapshot(cache, fetch=payloads.__getitem__)
            self.assertEqual((cache / 'current.json').read_bytes(), previous)

    def test_pointer_path_traversal_is_rejected(self):
        with tempfile.TemporaryDirectory() as dirname:
            pointer = Path(dirname) / 'current.json'
            pointer.write_bytes(encode({'snapshot': '../outside', 'manifest_sha256': 'a' * 64}))
            with self.assertRaisesRegex(ValueError, 'Invalid catalogue snapshot directory'):
                resolve_snapshot(pointer)

    def test_complete_snapshot_is_reproducible_and_reusable(self):
        with tempfile.TemporaryDirectory() as dirname:
            cache = Path(dirname); payloads = bundle()
            first = activate_snapshot(cache, fetch=payloads.__getitem__)
            paths, lock_path = resolve_snapshot(cache / 'current.json')
            lock = json.loads(lock_path.read_text())
            for index, path in paths.items():
                _, snapshot, _ = read_snapshot(path, index, lock=lock)
                self.assertEqual(snapshot['snapshot_state'], 'matches_release_manifest')
                self.assertEqual(snapshot['catalogue_version'], '1.0.0')
                self.assertTrue(snapshot['pinned_source_url'])
            calls = []
            def repeated(url):
                calls.append(url); return payloads[url]
            self.assertEqual(activate_snapshot(cache, fetch=repeated)['manifest_sha256'], first['manifest_sha256'])
            self.assertEqual(calls, [PORTAL_LOCK_URL])

    def test_interrupted_refresh_keeps_previous_snapshot(self):
        with tempfile.TemporaryDirectory() as dirname:
            cache = Path(dirname); activate_snapshot(cache, fetch=bundle().__getitem__)
            before = (cache / 'current.json').read_bytes(); newer = bundle('1.1.0')
            def interrupted(url):
                if 'autonomous-stem-agents-wiki' in url:
                    raise OSError('Synthetic network interruption')
                return newer[url]
            with self.assertRaises(OSError): activate_snapshot(cache, fetch=interrupted)
            self.assertEqual((cache / 'current.json').read_bytes(), before)
            self.assertFalse(list(cache.glob('.staging-*')))
            resolve_snapshot(cache / 'current.json')

    def test_bad_download_checksum_cannot_activate(self):
        with tempfile.TemporaryDirectory() as dirname:
            payloads = bundle(); key = pinned_url('coding_agents', '1.0.0', 'tools.json')
            rows = json.loads(payloads[key]); rows[0]['name'] = 'Altered'; payloads[key] = encode(rows)
            with self.assertRaisesRegex(ValueError, 'Release validation failed'):
                activate_snapshot(Path(dirname), fetch=payloads.__getitem__)
            self.assertFalse((Path(dirname) / 'current.json').exists())

    def test_bad_json_download_cannot_activate(self):
        with tempfile.TemporaryDirectory() as dirname:
            payloads = bundle(); payloads[pinned_url('foundation_models', '1.0.0', 'models_final.json')] = b'<html>error</html>'
            with self.assertRaises(ValueError): activate_snapshot(Path(dirname), fetch=payloads.__getitem__)
            self.assertFalse((Path(dirname) / 'current.json').exists())

    def test_local_draft_is_allowed_but_not_labelled_as_release(self):
        with tempfile.TemporaryDirectory() as dirname:
            cache = Path(dirname); activate_snapshot(cache, fetch=bundle().__getitem__)
            paths, lock_path = resolve_snapshot(cache / 'current.json')
            path = paths['foundation_models']; rows = json.loads(path.read_text()); rows[0]['name'] = 'Local draft'
            path.write_bytes(encode(rows))
            _, snapshot, _ = read_snapshot(path, 'foundation_models', lock=json.loads(lock_path.read_text()))
            self.assertEqual(snapshot['snapshot_state'], 'local_draft')
            self.assertIsNone(snapshot['pinned_source_url'])
            with self.assertRaisesRegex(ValueError, 'checksum mismatch'): resolve_snapshot(cache / 'current.json')

    def test_sidecar_tampering_is_detected(self):
        with tempfile.TemporaryDirectory() as dirname:
            cache = Path(dirname); activate_snapshot(cache, fetch=bundle().__getitem__)
            paths, _ = resolve_snapshot(cache / 'current.json')
            registry = paths['autonomous_agents'].parent / 'deprecated_ids.json'
            registry.write_bytes(encode([]))
            with self.assertRaisesRegex(ValueError, 'checksum mismatch'): resolve_snapshot(cache / 'current.json')

    def test_held_and_retired_nominations_keep_their_explanations(self):
        with tempfile.TemporaryDirectory() as dirname:
            cache = Path(dirname); activate_snapshot(cache, fetch=bundle().__getitem__)
            paths, lock = resolve_snapshot(cache / 'current.json')
            query = profile(); query['search']['explicit_candidate_ids'] = ['bfm-held-fixture', 'asa-retired-fixture', 'rca-absent']
            result = search_catalogues(query, paths, portal_lock=lock)
            self.assertEqual([x['state'] for x in result['nomination_dispositions']], ['held', 'retired_id', 'absent'])
            self.assertEqual(result['nomination_dispositions'][1]['replacement_id'], 'asa-cell-workflow')
            self.assertFalse(any(r['candidate_id'] == 'bfm-held-fixture' for r in result['results_by_index']['foundation_models']))

    def test_schema_mismatch_is_detected_even_with_valid_ids(self):
        with tempfile.TemporaryDirectory() as dirname:
            folder = Path(dirname)
            (folder / 'models_final.json').write_bytes(encode([{'id': 'bfm-test', 'name': 123}]))
            (folder / 'schema.json').write_bytes(encode({'type': 'array', 'items': {'properties': {'name': {'type': 'string'}}}}))
            with self.assertRaisesRegex(ValueError, 'name'): read_snapshot(folder / 'models_final.json', 'foundation_models')

    def test_schema_free_fixture_is_explicitly_unbound(self):
        _, snapshot, _ = read_snapshot(PATHS['foundation_models'], 'foundation_models')
        self.assertEqual(snapshot['schema_validation'], 'identity_only_no_schema')
        self.assertEqual(snapshot['snapshot_state'], 'unbound')

    def test_manifest_does_not_turn_metadata_free_input_into_a_release_or_draft(self):
        manifest = json.loads(bundle()[PORTAL_LOCK_URL])
        _, snapshot, _ = read_snapshot(PATHS['foundation_models'], 'foundation_models', lock=manifest)
        self.assertEqual(snapshot['snapshot_state'], 'unbound')
        self.assertIsNone(snapshot['pinned_source_url'])


class OutputProtectionTests(unittest.TestCase):
    def test_snapshot_pointer_and_audit_are_protected(self):
        with tempfile.TemporaryDirectory() as dirname:
            cache = Path(dirname); activate_snapshot(cache, fetch=bundle().__getitem__)
            pointer = cache / 'current.json'; _, lock = resolve_snapshot(pointer)
            for output in [pointer, lock, lock.parent / 'snapshot.json']:
                original = output.read_bytes()
                with contextlib.redirect_stderr(io.StringIO()):
                    result = main(['search', '--snapshot', str(pointer), '--profile', str(FIXTURES / 'query-profile.json'),
                                   '--output', str(output), '--force'])
                self.assertEqual(result, 2)
                self.assertEqual(output.read_bytes(), original)

    def test_cli_force_cannot_overwrite_any_input(self):
        with tempfile.TemporaryDirectory() as dirname:
            folder = Path(dirname)
            for name in ['query-profile.json', 'foundation.json', 'autonomous.json', 'coding.json']:
                (folder / name).write_bytes((FIXTURES / name).read_bytes())
            args = ['search', '--profile', str(folder / 'query-profile.json'), '--foundation-catalogue', str(folder / 'foundation.json'),
                    '--autonomous-catalogue', str(folder / 'autonomous.json'), '--coding-catalogue', str(folder / 'coding.json'), '--force']
            for name in ['coding.json', 'foundation.json', 'autonomous.json', 'query-profile.json']:
                with self.subTest(name=name):
                    original = (folder / name).read_bytes()
                    with contextlib.redirect_stderr(io.StringIO()):
                        self.assertEqual(main(args + ['--output', str(folder / name)]), 2)
                    self.assertEqual((folder / name).read_bytes(), original)

    def test_hardlink_and_symlink_aliases_are_protected(self):
        with tempfile.TemporaryDirectory() as dirname:
            folder = Path(dirname); source = folder / 'input.json'; source.write_bytes(b'[]')
            hard = folder / 'hard.json'; os.link(source, hard)
            link = folder / 'link.json'; link.symlink_to(source)
            for output in [hard, link]:
                with self.assertRaises(ValueError): write_json(output, {}, force=True, protected_paths=[source])
            self.assertEqual(source.read_bytes(), b'[]')

    def test_output_serialization_failure_preserves_existing_output(self):
        with tempfile.TemporaryDirectory() as dirname:
            output = Path(dirname) / 'output.json'; output.write_text('previous')
            with self.assertRaises(ValueError): write_json(output, {'value': float('nan')}, force=True)
            self.assertEqual(output.read_text(), 'previous')


if __name__ == '__main__':
    unittest.main()
