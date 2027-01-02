#!/usr/bin/env python3
"""Validate the five-file production release, retaining every legacy player check."""
from html.parser import HTMLParser
from pathlib import Path
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile

class ObservationAssets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.assets = []
        self.modules = 0
        self.scripts = 0
        self.meta = {}
        self.viewport = False
        self.title = False
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'title': self.title = True
        if tag == 'meta':
            self.meta[attrs.get('name')] = attrs.get('content')
            self.viewport |= attrs.get('name') == 'viewport'
        if tag == 'script':
            self.scripts += 1
            self.modules += attrs.get('type') == 'module'
        if tag in ('script','link','img','iframe','video','audio','source'):
            self.assets.extend(value for key,value in attrs.items() if key in ('src','href','srcset','poster') and value)

args = sys.argv[1:]
candidates = {
    '--candidate-30': ('multi-store-genre-pilot-30-2026-10-28', 'aec15a40ed968916f4120d04aab53731740ee82d', 30),
    '--candidate-31': ('multi-store-genre-pilot-31-2026-11-24', 'db1591ae8691adbf2cf375476db93bc1281c057a', 31),
    '--candidate-35': ('multi-store-genre-pilot-35-2026-11-24', 'a49eb238b3f18fc0aa2d8e2d3be913a4862c336c', 35),
    '--candidate-51': ('multi-store-genre-pilot-51-2026-11-25', 'f3296c542e795d691f472aa401626317e656b82a', 51),
    '--candidate-54': ('multi-store-identity-candidate-54-2026-11-26', '473884e85398c820c4453eafd1c932d56710b36c', 54),
    '--candidate-58': ('multi-store-identity-candidate-58-2026-11-27', '8ebc922447aa80c032802d7ab0709b15bafbf85f', 58),
    '--candidate-62': ('multi-store-identity-candidate-62-2026-11-27', '1d02909f335531ede09db8cd1665c12cf6f0f404', 62),
    '--candidate-66': ('multi-store-identity-candidate-66-2026-11-28', '99cfc494fb1f5e6bffd5b57476d1259358f7651c', 66),
    '--candidate-70': ('multi-store-identity-candidate-70-2026-11-28', 'bf459c7e6b9c417d4a9c91e91142f7b474a04ad0', 70),
    '--candidate-74': ('multi-store-identity-candidate-74-2026-11-28', '71a4f89cc4338e3e4fac6403f7edea803bc3a51f', 74),
    '--candidate-78': ('multi-store-identity-candidate-78-2026-11-29', '7054d491c729a955d6bc4687cd68e08d27563088', 78),
    '--candidate-84': ('multi-store-identity-candidate-84-2026-11-29', '436338691d77e532a632efeb182042cdb2eab0f4', 84),
    '--candidate-87': ('multi-store-identity-candidate-87-2026-11-29', '7d42a752280d360aa3673391c495dff7a34b8149', 87),
    '--candidate-90': ('multi-store-identity-candidate-90-2026-11-30', '253597b07f238b5fffa8cc6d01c59192cdc84049', 90),
    '--candidate-95': ('multi-store-identity-candidate-95-2026-12-01', '4d799921acd4aecb83e5d3daa3d46df231731687', 95),
    '--candidate-101': ('multi-store-identity-candidate-101-2026-12-01', '4d9cb4ff3751df92ab60f7833f2009c91c10df02', 101),
    '--candidate-104': ('multi-store-identity-candidate-104-2026-12-01', '73f07e192ea32125b05bfb38d29f7bad530a4966', 104),
    '--candidate-107': ('multi-store-identity-candidate-107-2026-12-02', 'de27f0ac2ed5483516e37a8c3eda155edc69b78e', 107),
    '--candidate-110': ('multi-store-identity-candidate-110-2026-12-02', 'd7abe41e89dce8baefbe38a6c99750a632d91c96', 110),
    '--candidate-112': ('multi-store-identity-candidate-112-2026-12-02', 'ec4d7a9a07d2d829a9e7a0e098e2424aa5df2f91', 112),
    '--candidate-115': ('multi-store-identity-candidate-115-2026-12-03', '4b106acd42a5f312366f6b2713ed086dbbe5c77a', 115),
    '--candidate-116': ('multi-store-identity-candidate-116-2026-12-03', '61f38424b65092a243061ed23029685f30dad5bc', 116),
    '--candidate-119': ('multi-store-identity-candidate-119-2026-12-03', '1d4a90b2dccd9839771bfbb2b5a382e31facbe6a', 119),
    '--candidate-121': ('multi-store-identity-candidate-121-2026-12-04', '5059b0d9618f1d2004e6679ec0cac0b800d91b0d', 121),
    '--candidate-122': ('multi-store-identity-candidate-122-2026-12-04', '2a7c061531a6a50e1edee6553150a3e12d122db0', 122),
    '--candidate-125': ('multi-store-identity-candidate-125-2026-12-04', '01bbdd9be52d0b8ff1bd4927fd661ce5634c92e3', 125),
    '--candidate-127': ('multi-store-identity-candidate-127-2026-12-05', '46b14e59cc241da190c11b9301eb6fc92a982ff9', 127),
    '--candidate-127-cyrillic': ('multi-store-identity-alias-enrichment-127-2026-12-05', '3a2f36160255a27da7ab96f5bd4a82d2cc0926ff', 127),
    '--candidate-129': ('multi-store-identity-candidate-129-2026-12-05', 'cea25e17de1cf5aff1e66182d124cfa5cbcd79d5', 129),
    '--candidate-131': ('multi-store-identity-candidate-131-2026-12-06', 'ccbc208f18d34bdc84eaedaf8b8ec711f9379f4b', 131),
    '--candidate-133': ('multi-store-identity-candidate-133-2026-12-06', 'a7b76b90efc020d2b6f5d3f9c828e2e88876d46d', 133),
    '--candidate-134': ('multi-store-identity-candidate-134-2026-12-06', '90e0c6020e4fb3b47a576db93dd9780e2a84f521', 134),
    '--candidate-135': ('multi-store-identity-candidate-135-2026-12-07', '3829f53d452ffcd9cb77615a5a610ad42de4e8e8', 135),
    '--candidate-137': ('multi-store-identity-candidate-137-2026-12-07', '924fec5cb97b86a068f2cedc43907c57ca5cc705', 137),
    '--candidate-138': ('multi-store-identity-candidate-138-2026-12-07', '897278eaac740b664243db0c1b877fe87d3da972', 138),
    '--candidate-140': ('multi-store-identity-candidate-140-2026-12-08', 'e6a20161cc7a842253cb57687242d8d9e014be9f', 140),
    '--candidate-142': ('multi-store-identity-candidate-142-2026-12-08', 'e4ce37848305bc24bb4ccddbe12084266d256a89', 142),
    '--candidate-144': ('multi-store-identity-candidate-144-2026-12-09', 'c6738ae391db49a81d29b4defd60ecc5c53669e6', 144),
    '--candidate-146': ('multi-store-identity-candidate-146-2026-12-09', '9c9b048dd4256b8f6e11d12f9529730ec812fb2c', 146),
    '--candidate-148': ('multi-store-identity-candidate-148-2026-12-10', '9d831ee75068d1b75f0f74bc9b93295cada10b8e', 148),
    '--candidate-150': ('multi-store-identity-candidate-150-2026-12-10', '79d3b20bd50356095f878e162798df5ce41e9ba2', 150),
    '--candidate-151': ('multi-store-identity-candidate-151-2026-12-10', '2073e20cb761335af33ac2b70a4c5a032f008c02', 151),
    '--candidate-152': ('multi-store-identity-candidate-152-2026-12-11', '4028051c22e805c1d555ef7fbc2de044d5b79c45', 152),
    '--candidate-155': ('multi-store-identity-candidate-155-2026-12-11', '326181e30a400b206d30b38ced09f35bcdc8c79b', 155),
    '--candidate-156': ('multi-store-identity-candidate-156-2026-12-11', '3c3f933938ac1042f04642e086e397e1884154e9', 156),
    '--candidate-157': ('multi-store-identity-candidate-157-2026-12-12', 'a3a956ba8fe1c4234baa8f5e626a5033b0f46935', 157),
    '--candidate-158': ('multi-store-identity-candidate-158-2026-12-12', 'fc59cce70ebb291e07fcf605215f699fe9d03935', 158),
    '--candidate-159': ('multi-store-identity-candidate-159-2026-12-12', '063e50eb52249038bc394d8b83d2c2f2ec6e6dfa', 159),
    '--candidate-161': ('multi-store-identity-candidate-161-2026-12-12', 'cfdf032cb6db0256b4ca6d9e760f486f430b1a9c', 161),
    '--candidate-162': ('multi-store-identity-candidate-162-2026-12-13', '06e4ad071cc9f407d0599d5c21270cfedaa3d597', 162),
    '--candidate-166': ('multi-store-identity-candidate-166-2026-12-13', 'e2c601e0957845936f6e270a2a81f5bf6697ce12', 166),
    '--candidate-168': ('multi-store-identity-candidate-168-2026-12-13', '91697e7e41a30fcc4b855ecb6c04bdfeadca1ff0', 168),
    '--candidate-171': ('multi-store-identity-candidate-171-2026-12-15', 'ff4852312eaf84e64bfa02799c39d536d03c5af8', 171),
    '--candidate-174': ('multi-store-identity-candidate-174-2026-12-15', '1958ad306178ffdac19347caef8e99cd9c65ec80', 174),
    '--candidate-175': ('multi-store-identity-candidate-175-2026-12-16', 'b795f066e9de338906aa8a5c5c9258b23a12891b', 175),
    '--candidate-177': ('multi-store-identity-candidate-177-2026-12-16', '5f4b3f2500e1d915cccf668268cea599c42bf8da', 177),
    '--candidate-178': ('multi-store-identity-candidate-178-2026-12-16', '2f1f8d2bde1f58917dc2e477da5f4dc3821bbd73', 178),
    '--candidate-181': ('multi-store-identity-candidate-181-2026-12-17', 'db00f540235350187516d83b8d915776b6942c70', 181),
    '--candidate-182': ('multi-store-identity-candidate-182-2026-12-17', '747bd428c161a1fcb69261245c13e3225a80ac38', 182),
    '--candidate-183': ('multi-store-identity-candidate-183-2026-12-17', '800b27e2970a71fa2868b8d001f9bb4492a7048b', 183),
    '--candidate-185': ('multi-store-identity-candidate-185-2026-12-18', '9489b93a74855553f8a66f164af8a4f0fadd2a1f', 185),
    '--candidate-186': ('multi-store-identity-candidate-186-2026-12-18', '0a51420b0042fc749e24f3a93688db01a053d625', 186),
    '--candidate-187': ('multi-store-identity-candidate-187-2026-12-18', 'aede23166debb8af949631e68da234d1b6de5a81', 187),
    '--candidate-189': ('multi-store-identity-candidate-189-2026-12-19', 'a013ab3327835ba635d20f92d54f218104670eb8', 189),
    '--candidate-190': ('multi-store-identity-candidate-190-2026-12-20', '8d0b57a1fd7b811d2e66e433ad6bc43ec1e4e54f', 190),
    '--candidate-191': ('multi-store-identity-candidate-191-2026-12-20', 'e141802ae500b9b0ee93f1a04ff0e5397cce9660', 191),
    '--candidate-192': ('multi-store-identity-candidate-192-2026-12-20', 'a3d16a3c137a4d0dd8f195d518fdfa400c3fde22', 192),
    '--candidate-194': ('multi-store-identity-candidate-194-2026-12-21', '262739876d84324ec351b2e212a767de8ba92b02', 194),
    '--candidate-195': ('multi-store-identity-candidate-195-2026-12-22', '6227805f99a1cf52bd13582fbb53e1959eea83e3', 195),
    '--candidate-196': ('multi-store-identity-candidate-196-2026-12-23', '12b5f6dfe8ca9b8f9be6676973946bc8d31e678a', 196),
    '--candidate-198': ('multi-store-identity-candidate-198-2026-12-23', '5dd42edbc1818dae0b5698f9fad86ef49282a5cd', 198),
    '--candidate-200': ('multi-store-identity-candidate-200-2026-12-23', '99c44993f099998dd87dadc5816b246de2e31923', 200),
    '--candidate-201': ('multi-store-identity-candidate-201-2026-12-24', 'fe701dc678a198a1e3368fcc902b76fe149b4757', 201),
    '--candidate-203': ('multi-store-identity-candidate-203-2026-12-24', 'dbe22b2df01ea1dd452ccd9d02decde1d7d645b4', 203),
    '--candidate-204': ('multi-store-identity-candidate-204-2026-12-26', '64a71032d80233681e635d2e8cb531b16fea6678', 204),
    '--candidate-206': ('multi-store-identity-candidate-206-2026-12-26', '2ed8ca91c76d333d7b2a9770d7c9f1d1a5ea0c49', 206),
    '--candidate-207': ('multi-store-identity-candidate-207-2026-12-26', 'e80e5009b359b29ec1e3a283f753a185f4bca355', 207),
    '--candidate-208': ('multi-store-identity-candidate-208-2026-12-27', '28ae7e750e618ff6c337e799384e4570291f9c7b', 208),
    '--candidate-209': ('multi-store-identity-candidate-209-2026-12-27', '809db34d4359bf2768673d3ded8fca2781d2a241', 209),
    '--candidate-210': ('multi-store-identity-candidate-210-2026-12-27', '91a38f83b392382f6404da91f97d88628c1935af', 210),
    '--candidate-212': ('multi-store-identity-candidate-212-2026-12-28', 'c8e653badb242264369ce5ec35a3cd60efaf2e56', 212),
    '--candidate-213': ('multi-store-identity-candidate-213-2026-12-28', '9e9ea029c2dbdf8270abc1bef5264818d1ee0cfb', 213),
    '--candidate-214': ('multi-store-identity-candidate-214-2026-12-28', '559c593b21ed2e922db3fe9b99b9e8448f7e2db4', 214),
    '--candidate-216': ('multi-store-identity-candidate-216-2026-12-28', '1721e0d3227b0b243ed79b47947575ea3cb1d7f5', 216),
    '--candidate-218': ('multi-store-identity-candidate-218-2026-12-29', '8173c3b310be0d67979f387a37a677a124c13a1e', 218),
    '--candidate-220': ('multi-store-identity-candidate-220-2026-12-29', 'c6a28ef9b5a3b1ac56c1159126933a53bd4a8553', 220),
    '--candidate-221': ('multi-store-identity-candidate-221-2026-12-29', '70e27df0b552aec94d26c4acff18dc0ef2616f69', 221),
    '--candidate-223': ('multi-store-identity-candidate-223-2026-12-30', 'fe73ec2c6fa63d156e82f0ba5b4f1d5c73681d3d', 223),
    '--candidate-225': ('multi-store-identity-candidate-225-2026-12-30', '560fe9536784616e3288b16af7dd768153d046fb', 225),
    '--candidate-235': ('multi-store-identity-candidate-235-2026-12-30', 'aef238e24dce84dc2313c108c056498fd26d84e0', 235),
    '--candidate-241': ('multi-store-identity-candidate-241-2026-12-31', '5ab36b282e364329b255fcaf93aa19906167e803', 241),
    '--candidate-246': ('multi-store-identity-candidate-246-2026-12-31', '12e8308506ad0643ec09f0619923a42d0f34b5c0', 246),
    '--candidate-249': ('multi-store-identity-candidate-249-2026-12-31', '70c683bf5358cab046f4eacba6979bdf211a22ab', 249),
    '--candidate-252': ('multi-store-identity-candidate-252-2027-01-01', '8a51aaab290b677879c9deebd0df660b2ebd0cf4', 252),
    '--candidate-256': ('multi-store-identity-candidate-256-2027-01-01', 'd492d5deaf674cc755fb51f2580bea431f8677b0', 256),
    '--candidate-260': ('multi-store-identity-candidate-260-2027-01-01', '15603205c3673f0aa01fc97907a47a468615c9dc', 260),
    '--candidate-264': ('multi-store-identity-candidate-264-2027-01-02', '5f4692c2a4757c928c6eb087fb4059ef411514b4', 264),
    '--candidate-267': ('multi-store-identity-candidate-267-2027-01-02', '98b99794ad2e57b444ee8b05cc00dbf54a36f94f', 267),
}
assert len(args) <= 2 and (len(args) < 2 or args[1] in candidates) and (not args or not args[0].startswith('-')), 'Expected [site [--candidate-30|--candidate-31|--candidate-35|--candidate-51|--candidate-54|--candidate-58|--candidate-62|--candidate-66|--candidate-70|--candidate-74|--candidate-78|--candidate-84|--candidate-87|--candidate-90|--candidate-95|--candidate-101|--candidate-104|--candidate-107|--candidate-110|--candidate-112|--candidate-115|--candidate-116|--candidate-119|--candidate-121|--candidate-122|--candidate-125|--candidate-127|--candidate-127-cyrillic|--candidate-129|--candidate-131|--candidate-133|--candidate-134|--candidate-135|--candidate-137|--candidate-138|--candidate-140|--candidate-142|--candidate-144|--candidate-146|--candidate-148|--candidate-150|--candidate-151|--candidate-152|--candidate-155|--candidate-156|--candidate-157|--candidate-158|--candidate-159|--candidate-161|--candidate-162|--candidate-166|--candidate-168|--candidate-171|--candidate-174|--candidate-175|--candidate-177|--candidate-178|--candidate-181|--candidate-182|--candidate-183|--candidate-185|--candidate-186|--candidate-187|--candidate-189|--candidate-190|--candidate-191|--candidate-192|--candidate-194|--candidate-195|--candidate-196|--candidate-198|--candidate-200|--candidate-201|--candidate-203|--candidate-204|--candidate-206|--candidate-207|--candidate-208|--candidate-209|--candidate-210|--candidate-212|--candidate-213|--candidate-214|--candidate-216|--candidate-218|--candidate-220|--candidate-221|--candidate-223|--candidate-225|--candidate-235|--candidate-241|--candidate-246|--candidate-249|--candidate-252|--candidate-256|--candidate-260|--candidate-264|--candidate-267]]'
site = Path(args[0] if args else '_site').resolve()
expected_catalog, expected_evidence, expected_count = candidates[args[1]] if len(args) == 2 else candidates['--candidate-267']
root = Path(__file__).resolve().parents[1]
base = {'index.html','.nojekyll','bridge-worker.js','player.css'}
expected = base | {'observations.html'}
assert {p.relative_to(site).as_posix() for p in site.rglob('*') if p.is_file()} == expected, 'Unexpected production release contents'
assert all((site / name).is_file() and not (site / name).is_symlink() for name in expected), 'Expected regular release files'
text = (site / 'observations.html').read_text(encoding='utf-8')
budget = 100000 if expected_count <= 250 else 200000 if expected_count <= 1000 else 320000
assert 0 < len(text.encode()) < budget, 'Observation payload exceeds selected catalog size budget'
# The tier comes from the exact selected binding, not an untrusted page count.
embedded = re.findall(r'^const OBSERVATION_DATA = (.+);$', text, re.M)
assert len(embedded) == 1, 'Expected one observation model'
model = json.loads(embedded[0])
assert model['catalog'] == expected_catalog and model['evidence'] == expected_evidence, 'Embedded observation binding mismatch'
assert len(model['games']) == expected_count, 'Embedded observation catalog count mismatch'
parser = ObservationAssets(); parser.feed(text)
assert parser.title and parser.viewport and parser.modules == parser.scripts == 1, 'Incomplete observation document'
assert not parser.assets, 'Observation explorer must be self-contained'
assert not re.search(r'\bfetch\s*\(|XMLHttpRequest\s*\(|sendBeacon\s*\(|importScripts\s*\(|new\s+WebSocket\s*\(', text), 'Unexpected observation network API'
styles = re.findall(r'<style>([\s\S]*?)</style>', text)
assert len(styles) == 1 and not re.search(r'@import\b|url\s*\(', styles[0], re.I), 'Unexpected observation stylesheet assets'
assert parser.meta.get('playmancer-observations') == expected_evidence, 'Observation fingerprint missing or wrong for selected release'
assert parser.meta.get('playmancer-catalog') == expected_catalog, 'Wrong selected release catalog'
main = ObservationAssets(); main_text = (site / 'index.html').read_text(encoding='utf-8'); main.feed(main_text)
for key in ('playmancer-revision','playmancer-catalog'):
    assert parser.meta.get(key) and parser.meta[key] == main.meta.get(key), f'Observation {key} differs from player'
assert 'href="./observations.html" target="_blank" rel="noopener noreferrer"' in main_text, 'Explorer entry or basket isolation missing'
assert f'data-observation-catalog="{expected_catalog}" data-observation-evidence="{expected_evidence}"' in main_text, 'Player observation binding differs from selected release'
# The legacy validator still receives EXACT player bytes; only the separately
# validated new page is outside its four-file contract. Nothing is stripped.
with tempfile.TemporaryDirectory(prefix='playmancer-core-preflight-') as directory:
    for name in base: shutil.copyfile(site / name, Path(directory) / name)
    subprocess.run([sys.executable, str(root / 'scripts/pages-preflight.py'), directory], check=True)
print(json.dumps({'status':'PASS','files':sorted(expected),'observations_bytes':len(text.encode()),
                  'observations_sha256':hashlib.sha256(text.encode()).hexdigest(),
                  'scope':'LOCAL_STATIC_PAYLOAD_ONLY_NOT_DEPLOYED'}, indent=2))
