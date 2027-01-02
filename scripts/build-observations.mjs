import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { prepareObservations, REVIEWED_OBSERVATIONS_SHA, REVIEWED_CATALOG_SHA, OBSERVATION_VERSION,
  CANDIDATE_CATALOG_ID, CANDIDATE_CATALOG_SHA, CANDIDATE_OBSERVATIONS_SHA,
  CATALOG_35_ID, CATALOG_35_SHA, OBSERVATIONS_35_SHA,
  CATALOG_51_ID, CATALOG_51_SHA, OBSERVATIONS_51_SHA,
  CATALOG_54_ID, CATALOG_54_SHA, OBSERVATIONS_54_SHA,
  CATALOG_58_ID, CATALOG_58_SHA, OBSERVATIONS_58_SHA,
  CATALOG_62_ID, CATALOG_62_SHA, OBSERVATIONS_62_SHA,
  CATALOG_66_ID, CATALOG_66_SHA, OBSERVATIONS_66_SHA,
  CATALOG_70_ID, CATALOG_70_SHA, OBSERVATIONS_70_SHA,
  CATALOG_74_ID, CATALOG_74_SHA, OBSERVATIONS_74_SHA,
  CATALOG_78_ID, CATALOG_78_SHA, OBSERVATIONS_78_SHA,
  CATALOG_84_ID, CATALOG_84_SHA, OBSERVATIONS_84_SHA,
  CATALOG_87_ID, CATALOG_87_SHA, OBSERVATIONS_87_SHA,
  CATALOG_90_ID, CATALOG_90_SHA, OBSERVATIONS_90_SHA,
  CATALOG_95_ID, CATALOG_95_SHA, OBSERVATIONS_95_SHA,
  CATALOG_101_ID, CATALOG_101_SHA, OBSERVATIONS_101_SHA,
  CATALOG_104_ID, CATALOG_104_SHA, OBSERVATIONS_104_SHA,
  CATALOG_107_ID, CATALOG_107_SHA, OBSERVATIONS_107_SHA,
  CATALOG_110_ID, CATALOG_110_SHA, OBSERVATIONS_110_SHA,
  CATALOG_112_ID, CATALOG_112_SHA, OBSERVATIONS_112_SHA,
  CATALOG_115_ID, CATALOG_115_SHA, OBSERVATIONS_115_SHA,
  CATALOG_116_ID, CATALOG_116_SHA, OBSERVATIONS_116_SHA,
  CATALOG_119_ID, CATALOG_119_SHA, OBSERVATIONS_119_SHA,
  CATALOG_121_ID, CATALOG_121_SHA, OBSERVATIONS_121_SHA,
  CATALOG_122_ID, CATALOG_122_SHA, OBSERVATIONS_122_SHA,
  CATALOG_125_ID, CATALOG_125_SHA, OBSERVATIONS_125_SHA,
  CATALOG_127_ID, CATALOG_127_SHA, OBSERVATIONS_127_SHA,
  CATALOG_127_CYRILLIC_ID, CATALOG_127_CYRILLIC_SHA, OBSERVATIONS_127_CYRILLIC_SHA,
  CATALOG_129_ID, CATALOG_129_SHA, OBSERVATIONS_129_SHA,
  CATALOG_131_ID, CATALOG_131_SHA, OBSERVATIONS_131_SHA,
  CATALOG_133_ID, CATALOG_133_SHA, OBSERVATIONS_133_SHA,
  CATALOG_134_ID, CATALOG_134_SHA, OBSERVATIONS_134_SHA,
  CATALOG_135_ID, CATALOG_135_SHA, OBSERVATIONS_135_SHA,
  CATALOG_137_ID, CATALOG_137_SHA, OBSERVATIONS_137_SHA,
  CATALOG_138_ID, CATALOG_138_SHA, OBSERVATIONS_138_SHA,
  CATALOG_140_ID, CATALOG_140_SHA, OBSERVATIONS_140_SHA,
  CATALOG_142_ID, CATALOG_142_SHA, OBSERVATIONS_142_SHA,
  CATALOG_144_ID, CATALOG_144_SHA, OBSERVATIONS_144_SHA,
  CATALOG_146_ID, CATALOG_146_SHA, OBSERVATIONS_146_SHA,
  CATALOG_148_ID, CATALOG_148_SHA, OBSERVATIONS_148_SHA,
  CATALOG_150_ID, CATALOG_150_SHA, OBSERVATIONS_150_SHA,
  CATALOG_151_ID, CATALOG_151_SHA, OBSERVATIONS_151_SHA,
  CATALOG_152_ID, CATALOG_152_SHA, OBSERVATIONS_152_SHA,
  CATALOG_155_ID, CATALOG_155_SHA, OBSERVATIONS_155_SHA,
  CATALOG_156_ID, CATALOG_156_SHA, OBSERVATIONS_156_SHA,
  CATALOG_157_ID, CATALOG_157_SHA, OBSERVATIONS_157_SHA,
  CATALOG_158_ID, CATALOG_158_SHA, OBSERVATIONS_158_SHA,
  CATALOG_159_ID, CATALOG_159_SHA, OBSERVATIONS_159_SHA,
  CATALOG_161_ID, CATALOG_161_SHA, OBSERVATIONS_161_SHA,
  CATALOG_162_ID, CATALOG_162_SHA, OBSERVATIONS_162_SHA,
  CATALOG_166_ID, CATALOG_166_SHA, OBSERVATIONS_166_SHA,
  CATALOG_168_ID, CATALOG_168_SHA, OBSERVATIONS_168_SHA,
  CATALOG_171_ID, CATALOG_171_SHA, OBSERVATIONS_171_SHA,
  CATALOG_174_ID, CATALOG_174_SHA, OBSERVATIONS_174_SHA,
  CATALOG_175_ID, CATALOG_175_SHA, OBSERVATIONS_175_SHA,
  CATALOG_177_ID, CATALOG_177_SHA, OBSERVATIONS_177_SHA,
  CATALOG_178_ID, CATALOG_178_SHA, OBSERVATIONS_178_SHA,
  CATALOG_181_ID, CATALOG_181_SHA, OBSERVATIONS_181_SHA,
  CATALOG_182_ID, CATALOG_182_SHA, OBSERVATIONS_182_SHA,
  CATALOG_183_ID, CATALOG_183_SHA, OBSERVATIONS_183_SHA,
  CATALOG_185_ID, CATALOG_185_SHA, OBSERVATIONS_185_SHA,
  CATALOG_186_ID, CATALOG_186_SHA, OBSERVATIONS_186_SHA,
  CATALOG_187_ID, CATALOG_187_SHA, OBSERVATIONS_187_SHA,
  CATALOG_189_ID, CATALOG_189_SHA, OBSERVATIONS_189_SHA,
  CATALOG_190_ID, CATALOG_190_SHA, OBSERVATIONS_190_SHA,
  CATALOG_191_ID, CATALOG_191_SHA, OBSERVATIONS_191_SHA,
  CATALOG_192_ID, CATALOG_192_SHA, OBSERVATIONS_192_SHA,
  CATALOG_194_ID, CATALOG_194_SHA, OBSERVATIONS_194_SHA,
  CATALOG_195_ID, CATALOG_195_SHA, OBSERVATIONS_195_SHA,
  CATALOG_196_ID, CATALOG_196_SHA, OBSERVATIONS_196_SHA,
  CATALOG_198_ID, CATALOG_198_SHA, OBSERVATIONS_198_SHA,
  CATALOG_200_ID, CATALOG_200_SHA, OBSERVATIONS_200_SHA,
  CATALOG_201_ID, CATALOG_201_SHA, OBSERVATIONS_201_SHA,
  CATALOG_203_ID, CATALOG_203_SHA, OBSERVATIONS_203_SHA,
  CATALOG_204_ID, CATALOG_204_SHA, OBSERVATIONS_204_SHA,
  CATALOG_206_ID, CATALOG_206_SHA, OBSERVATIONS_206_SHA,
  CATALOG_207_ID, CATALOG_207_SHA, OBSERVATIONS_207_SHA,
  CATALOG_208_ID, CATALOG_208_SHA, OBSERVATIONS_208_SHA,
  CATALOG_209_ID, CATALOG_209_SHA, OBSERVATIONS_209_SHA,
  CATALOG_210_ID, CATALOG_210_SHA, OBSERVATIONS_210_SHA,
  CATALOG_212_ID, CATALOG_212_SHA, OBSERVATIONS_212_SHA,
  CATALOG_213_ID, CATALOG_213_SHA, OBSERVATIONS_213_SHA,
  CATALOG_214_ID, CATALOG_214_SHA, OBSERVATIONS_214_SHA,
  CATALOG_216_ID, CATALOG_216_SHA, OBSERVATIONS_216_SHA,
  CATALOG_218_ID, CATALOG_218_SHA, OBSERVATIONS_218_SHA,
  CATALOG_220_ID, CATALOG_220_SHA, OBSERVATIONS_220_SHA,
  CATALOG_221_ID, CATALOG_221_SHA, OBSERVATIONS_221_SHA,
  CATALOG_223_ID, CATALOG_223_SHA, OBSERVATIONS_223_SHA,
  CATALOG_225_ID, CATALOG_225_SHA, OBSERVATIONS_225_SHA,
  CATALOG_235_ID, CATALOG_235_SHA, OBSERVATIONS_235_SHA,
  CATALOG_241_ID, CATALOG_241_SHA, OBSERVATIONS_241_SHA,
  CATALOG_246_ID, CATALOG_246_SHA, OBSERVATIONS_246_SHA,
  CATALOG_249_ID, CATALOG_249_SHA, OBSERVATIONS_249_SHA,
  CATALOG_252_ID, CATALOG_252_SHA, OBSERVATIONS_252_SHA,
  CATALOG_256_ID, CATALOG_256_SHA, OBSERVATIONS_256_SHA,
  CATALOG_260_ID, CATALOG_260_SHA, OBSERVATIONS_260_SHA,
  CATALOG_264_ID, CATALOG_264_SHA, OBSERVATIONS_264_SHA,
  CATALOG_267_ID, CATALOG_267_SHA, OBSERVATIONS_267_SHA } from '../src/observations.js';

export const OBSERVATION_CATALOG_ID = 'multi-store-genre-pilot-30-2026-10-28';
// Exact bindings; the candidate never aliases the live snapshot.
const bindings = new Map([
  [OBSERVATION_CATALOG_ID, { catalogSha: REVIEWED_CATALOG_SHA, evidence: REVIEWED_OBSERVATIONS_SHA,
    file: 'examples/semantic-tags-reviewed-29.v1.json' }],
  [CANDIDATE_CATALOG_ID, { catalogSha: CANDIDATE_CATALOG_SHA, evidence: CANDIDATE_OBSERVATIONS_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog31.v1.json' }],
  [CATALOG_35_ID, { catalogSha: CATALOG_35_SHA, evidence: OBSERVATIONS_35_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog35.v1.json' }],
  [CATALOG_51_ID, { catalogSha: CATALOG_51_SHA, evidence: OBSERVATIONS_51_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog51.v1.json' }],
  [CATALOG_54_ID, { catalogSha: CATALOG_54_SHA, evidence: OBSERVATIONS_54_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog54.v1.json' }],
  [CATALOG_58_ID, { catalogSha: CATALOG_58_SHA, evidence: OBSERVATIONS_58_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog58.v1.json' }],
  [CATALOG_62_ID, { catalogSha: CATALOG_62_SHA, evidence: OBSERVATIONS_62_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog62.v1.json' }],
  [CATALOG_66_ID, { catalogSha: CATALOG_66_SHA, evidence: OBSERVATIONS_66_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog66.v1.json' }],
  [CATALOG_70_ID, { catalogSha: CATALOG_70_SHA, evidence: OBSERVATIONS_70_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog70.v1.json' }],
  [CATALOG_74_ID, { catalogSha: CATALOG_74_SHA, evidence: OBSERVATIONS_74_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog74.v1.json' }],
  [CATALOG_78_ID, { catalogSha: CATALOG_78_SHA, evidence: OBSERVATIONS_78_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog78.v1.json' }],
  [CATALOG_84_ID, { catalogSha: CATALOG_84_SHA, evidence: OBSERVATIONS_84_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog84.v1.json' }],
  [CATALOG_87_ID, { catalogSha: CATALOG_87_SHA, evidence: OBSERVATIONS_87_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog87.v1.json' }],
  [CATALOG_90_ID, { catalogSha: CATALOG_90_SHA, evidence: OBSERVATIONS_90_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog90.v1.json' }],
  [CATALOG_95_ID, { catalogSha: CATALOG_95_SHA, evidence: OBSERVATIONS_95_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog95.v1.json' }],
  [CATALOG_101_ID, { catalogSha: CATALOG_101_SHA, evidence: OBSERVATIONS_101_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog101.v1.json' }],
  [CATALOG_104_ID, { catalogSha: CATALOG_104_SHA, evidence: OBSERVATIONS_104_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog104.v1.json' }],
  [CATALOG_107_ID, { catalogSha: CATALOG_107_SHA, evidence: OBSERVATIONS_107_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog107.v1.json' }],
  [CATALOG_110_ID, { catalogSha: CATALOG_110_SHA, evidence: OBSERVATIONS_110_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog110.v1.json' }],
  [CATALOG_112_ID, { catalogSha: CATALOG_112_SHA, evidence: OBSERVATIONS_112_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog112.v1.json' }],
  [CATALOG_115_ID, { catalogSha: CATALOG_115_SHA, evidence: OBSERVATIONS_115_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog115.v1.json' }],
  [CATALOG_116_ID, { catalogSha: CATALOG_116_SHA, evidence: OBSERVATIONS_116_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog116.v1.json' }],
  [CATALOG_119_ID, { catalogSha: CATALOG_119_SHA, evidence: OBSERVATIONS_119_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog119.v1.json' }],
  [CATALOG_121_ID, { catalogSha: CATALOG_121_SHA, evidence: OBSERVATIONS_121_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog121.v1.json' }],
  [CATALOG_122_ID, { catalogSha: CATALOG_122_SHA, evidence: OBSERVATIONS_122_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog122.v1.json' }],
  [CATALOG_125_ID, { catalogSha: CATALOG_125_SHA, evidence: OBSERVATIONS_125_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog125.v1.json' }],
  [CATALOG_127_ID, { catalogSha: CATALOG_127_SHA, evidence: OBSERVATIONS_127_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog127.v1.json' }],
  [CATALOG_127_CYRILLIC_ID, { catalogSha: CATALOG_127_CYRILLIC_SHA, evidence: OBSERVATIONS_127_CYRILLIC_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog127-cyrillic.v1.json' }],
  [CATALOG_129_ID, { catalogSha: CATALOG_129_SHA, evidence: OBSERVATIONS_129_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog129.v1.json' }],
  [CATALOG_131_ID, { catalogSha: CATALOG_131_SHA, evidence: OBSERVATIONS_131_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog131.v1.json' }],
  [CATALOG_133_ID, { catalogSha: CATALOG_133_SHA, evidence: OBSERVATIONS_133_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog133.v1.json' }],
  [CATALOG_134_ID, { catalogSha: CATALOG_134_SHA, evidence: OBSERVATIONS_134_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog134.v1.json' }],
  [CATALOG_135_ID, { catalogSha: CATALOG_135_SHA, evidence: OBSERVATIONS_135_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog135.v1.json' }],
  [CATALOG_137_ID, { catalogSha: CATALOG_137_SHA, evidence: OBSERVATIONS_137_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog137.v1.json' }],
  [CATALOG_138_ID, { catalogSha: CATALOG_138_SHA, evidence: OBSERVATIONS_138_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog138.v1.json' }],
  [CATALOG_140_ID, { catalogSha: CATALOG_140_SHA, evidence: OBSERVATIONS_140_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog140.v1.json' }],
  [CATALOG_142_ID, { catalogSha: CATALOG_142_SHA, evidence: OBSERVATIONS_142_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog142.v1.json' }],
  [CATALOG_144_ID, { catalogSha: CATALOG_144_SHA, evidence: OBSERVATIONS_144_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog144.v1.json' }],
  [CATALOG_146_ID, { catalogSha: CATALOG_146_SHA, evidence: OBSERVATIONS_146_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog146.v1.json' }],
  [CATALOG_148_ID, { catalogSha: CATALOG_148_SHA, evidence: OBSERVATIONS_148_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog148.v1.json' }],
  [CATALOG_150_ID, { catalogSha: CATALOG_150_SHA, evidence: OBSERVATIONS_150_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog150.v1.json' }],
  [CATALOG_151_ID, { catalogSha: CATALOG_151_SHA, evidence: OBSERVATIONS_151_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog151.v1.json' }],
  [CATALOG_152_ID, { catalogSha: CATALOG_152_SHA, evidence: OBSERVATIONS_152_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog152.v1.json' }],
  [CATALOG_155_ID, { catalogSha: CATALOG_155_SHA, evidence: OBSERVATIONS_155_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog155.v1.json' }],
  [CATALOG_156_ID, { catalogSha: CATALOG_156_SHA, evidence: OBSERVATIONS_156_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog156.v1.json' }],
  [CATALOG_157_ID, { catalogSha: CATALOG_157_SHA, evidence: OBSERVATIONS_157_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog157.v1.json' }],
  [CATALOG_158_ID, { catalogSha: CATALOG_158_SHA, evidence: OBSERVATIONS_158_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog158.v1.json' }],
  [CATALOG_159_ID, { catalogSha: CATALOG_159_SHA, evidence: OBSERVATIONS_159_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog159.v1.json' }],
  [CATALOG_161_ID, { catalogSha: CATALOG_161_SHA, evidence: OBSERVATIONS_161_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog161.v1.json' }],
  [CATALOG_162_ID, { catalogSha: CATALOG_162_SHA, evidence: OBSERVATIONS_162_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog162.v1.json' }],
  [CATALOG_166_ID, { catalogSha: CATALOG_166_SHA, evidence: OBSERVATIONS_166_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog166.v1.json' }],
  [CATALOG_168_ID, { catalogSha: CATALOG_168_SHA, evidence: OBSERVATIONS_168_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog168.v1.json' }],
  [CATALOG_171_ID, { catalogSha: CATALOG_171_SHA, evidence: OBSERVATIONS_171_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog171.v1.json' }],
  [CATALOG_174_ID, { catalogSha: CATALOG_174_SHA, evidence: OBSERVATIONS_174_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog174.v1.json' }],
  [CATALOG_175_ID, { catalogSha: CATALOG_175_SHA, evidence: OBSERVATIONS_175_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog175.v1.json' }],
  [CATALOG_177_ID, { catalogSha: CATALOG_177_SHA, evidence: OBSERVATIONS_177_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog177.v1.json' }],
  [CATALOG_178_ID, { catalogSha: CATALOG_178_SHA, evidence: OBSERVATIONS_178_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog178.v1.json' }],
  [CATALOG_181_ID, { catalogSha: CATALOG_181_SHA, evidence: OBSERVATIONS_181_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog181.v1.json' }],
  [CATALOG_182_ID, { catalogSha: CATALOG_182_SHA, evidence: OBSERVATIONS_182_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog182.v1.json' }],
  [CATALOG_183_ID, { catalogSha: CATALOG_183_SHA, evidence: OBSERVATIONS_183_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog183.v1.json' }],
  [CATALOG_185_ID, { catalogSha: CATALOG_185_SHA, evidence: OBSERVATIONS_185_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog185.v1.json' }],
  [CATALOG_186_ID, { catalogSha: CATALOG_186_SHA, evidence: OBSERVATIONS_186_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog186.v1.json' }],
  [CATALOG_187_ID, { catalogSha: CATALOG_187_SHA, evidence: OBSERVATIONS_187_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog187.v1.json' }],
  [CATALOG_189_ID, { catalogSha: CATALOG_189_SHA, evidence: OBSERVATIONS_189_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog189.v1.json' }],
  [CATALOG_190_ID, { catalogSha: CATALOG_190_SHA, evidence: OBSERVATIONS_190_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog190.v1.json' }],
  [CATALOG_191_ID, { catalogSha: CATALOG_191_SHA, evidence: OBSERVATIONS_191_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog191.v1.json' }],
  [CATALOG_192_ID, { catalogSha: CATALOG_192_SHA, evidence: OBSERVATIONS_192_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog192.v1.json' }],
  [CATALOG_194_ID, { catalogSha: CATALOG_194_SHA, evidence: OBSERVATIONS_194_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog194.v1.json' }],
  [CATALOG_195_ID, { catalogSha: CATALOG_195_SHA, evidence: OBSERVATIONS_195_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog195.v1.json' }],
  [CATALOG_196_ID, { catalogSha: CATALOG_196_SHA, evidence: OBSERVATIONS_196_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog196.v1.json' }],
  [CATALOG_198_ID, { catalogSha: CATALOG_198_SHA, evidence: OBSERVATIONS_198_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog198.v1.json' }],
  [CATALOG_200_ID, { catalogSha: CATALOG_200_SHA, evidence: OBSERVATIONS_200_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog200.v1.json' }],
  [CATALOG_201_ID, { catalogSha: CATALOG_201_SHA, evidence: OBSERVATIONS_201_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog201.v1.json' }],
  [CATALOG_203_ID, { catalogSha: CATALOG_203_SHA, evidence: OBSERVATIONS_203_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog203.v1.json' }],
  [CATALOG_204_ID, { catalogSha: CATALOG_204_SHA, evidence: OBSERVATIONS_204_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog204.v1.json' }],
  [CATALOG_206_ID, { catalogSha: CATALOG_206_SHA, evidence: OBSERVATIONS_206_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog206.v1.json' }],
  [CATALOG_207_ID, { catalogSha: CATALOG_207_SHA, evidence: OBSERVATIONS_207_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog207.v1.json' }],
  [CATALOG_208_ID, { catalogSha: CATALOG_208_SHA, evidence: OBSERVATIONS_208_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog208.v1.json' }],
  [CATALOG_209_ID, { catalogSha: CATALOG_209_SHA, evidence: OBSERVATIONS_209_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog209.v1.json' }],
  [CATALOG_210_ID, { catalogSha: CATALOG_210_SHA, evidence: OBSERVATIONS_210_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog210.v1.json' }],
  [CATALOG_212_ID, { catalogSha: CATALOG_212_SHA, evidence: OBSERVATIONS_212_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog212.v1.json' }],
  [CATALOG_213_ID, { catalogSha: CATALOG_213_SHA, evidence: OBSERVATIONS_213_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog213.v1.json' }],
  [CATALOG_214_ID, { catalogSha: CATALOG_214_SHA, evidence: OBSERVATIONS_214_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog214.v1.json' }],
  [CATALOG_216_ID, { catalogSha: CATALOG_216_SHA, evidence: OBSERVATIONS_216_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog216.v1.json' }],
  [CATALOG_218_ID, { catalogSha: CATALOG_218_SHA, evidence: OBSERVATIONS_218_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog218.v1.json' }],
  [CATALOG_220_ID, { catalogSha: CATALOG_220_SHA, evidence: OBSERVATIONS_220_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog220.v1.json' }],
  [CATALOG_221_ID, { catalogSha: CATALOG_221_SHA, evidence: OBSERVATIONS_221_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog221.v1.json' }],
  [CATALOG_223_ID, { catalogSha: CATALOG_223_SHA, evidence: OBSERVATIONS_223_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog223.v1.json' }],
  [CATALOG_225_ID, { catalogSha: CATALOG_225_SHA, evidence: OBSERVATIONS_225_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog225.v1.json' }],
  [CATALOG_235_ID, { catalogSha: CATALOG_235_SHA, evidence: OBSERVATIONS_235_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog235.v1.json' }],
  [CATALOG_241_ID, { catalogSha: CATALOG_241_SHA, evidence: OBSERVATIONS_241_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog241.v1.json' }],
  [CATALOG_246_ID, { catalogSha: CATALOG_246_SHA, evidence: OBSERVATIONS_246_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog246.v1.json' }],
  [CATALOG_249_ID, { catalogSha: CATALOG_249_SHA, evidence: OBSERVATIONS_249_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog249.v1.json' }],
  [CATALOG_252_ID, { catalogSha: CATALOG_252_SHA, evidence: OBSERVATIONS_252_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog252.v1.json' }],
  [CATALOG_256_ID, { catalogSha: CATALOG_256_SHA, evidence: OBSERVATIONS_256_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog256.v1.json' }],
  [CATALOG_260_ID, { catalogSha: CATALOG_260_SHA, evidence: OBSERVATIONS_260_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog260.v1.json' }],
  [CATALOG_264_ID, { catalogSha: CATALOG_264_SHA, evidence: OBSERVATIONS_264_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog264.v1.json' }],
  [CATALOG_267_ID, { catalogSha: CATALOG_267_SHA, evidence: OBSERVATIONS_267_SHA,
    file: 'examples/semantic-tags-reviewed-30.catalog267.v1.json' }],
]);
export const gitObservationBlob = bytes => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
const observationJSON = value => JSON.stringify(value).replace(/[<>&\u2028\u2029]/g,
  character => '\\u' + character.charCodeAt(0).toString(16).padStart(4, '0'));
export async function readReleaseObservations(root, catalog, catalogBytes) {
  const binding = bindings.get(catalog.snapshotId);
  if (!binding) return null;
  if (!catalogBytes || gitObservationBlob(catalogBytes) !== binding.catalogSha)
    throw new Error('Observation catalog blob mismatch');
  const raw = await readFile(join(root, binding.file));
  if (gitObservationBlob(raw) !== binding.evidence) throw new Error('Reviewed observation blob mismatch');
  return prepareObservations(JSON.parse(catalogBytes.toString('utf8')), JSON.parse(raw.toString('utf8')), binding.evidence);
}
export async function buildObservationPage(root, catalog, catalogBytes, revision) {
  const model = await readReleaseObservations(root, catalog, catalogBytes);
  if (model === null) return null;
  if (revision !== 'unpublished' && !/^[a-f0-9]{40}$/.test(revision)) throw new Error('Invalid observation publication revision');
  let core = await readFile(join(root, 'src/observations.js'), 'utf8');
  let ui = await readFile(join(root, 'src/observations-ui.js'), 'utf8');
  const importLine = "import { compareObservations, searchObservations, encodeObservationState, decodeObservationState } from './observations.js';\n";
  if (ui.split(importLine).length !== 2 || ui.split('const OBSERVATION_DATA = null;').length !== 2)
    throw new Error('Unexpected observation UI module shape');
  // The model is already validated against both pinned blobs above. Do not ship
  // the growing historical binding table or its build-only validation helpers.
  const buildOnlyStart = 'export const REVIEWED_OBSERVATIONS_SHA = ';
  const browserStart = 'export function compareObservations(';
  if (core.split(buildOnlyStart).length !== 2 || core.split(browserStart).length !== 2 ||
      core.indexOf(buildOnlyStart) >= core.indexOf(browserStart))
    throw new Error('Unexpected observation core module shape');
  const buildOnly = core.slice(core.indexOf(buildOnlyStart), core.indexOf(browserStart));
  const browserCore = core.slice(0, core.indexOf(buildOnlyStart)) + core.slice(core.indexOf(browserStart));
  const buildOnlyNames = [...buildOnly.matchAll(/^(?:export )?(?:const|function) (\w+)/gm)].map(match => match[1]);
  if (!buildOnlyNames.includes('prepareObservations') || buildOnlyNames.some(name =>
    new RegExp('\\b' + name + '\\b').test(browserCore + '\n' + ui)))
    throw new Error('Observation runtime references build-only declarations');
  core = browserCore.replace(/^export /gm, '');
  ui = ui.replace(importLine, '').replace('const OBSERVATION_DATA = null;', () => 'const OBSERVATION_DATA = ' + observationJSON(model) + ';');
  const script = core + '\n' + ui;
  if (/^\s*(?:import|export)\s/m.test(script) || /<\/script/i.test(script)) throw new Error('Unsafe observation bundle');
  new Script(script, { filename: 'playmancer-observations.js' });
  const template = await readFile(join(root, 'observations.html'), 'utf8');
  const entry = '<script type="module" src="./src/observations-ui.js"></script>';
  if (template.split(entry).length !== 2 || template.split('</head>').length !== 2)
    throw new Error('Unexpected observation HTML template');
  const html = template.replace(entry, () => '<script type="module">\n' + script + '\n</script>')
    .replace('</head>', `<meta name="playmancer-revision" content="${revision}">\n<meta name="playmancer-catalog" content="${model.catalog}">\n<meta name="playmancer-observations" content="${model.evidence}">\n</head>`);
  // Keep the existing small-release ceiling. Sparse scale measurements on the
  // 35-game evidence set were 146,752 bytes at 1,000 and 237,752 at 2,000.
  // Separate tiers leave room for normal titles and UI without relaxing inline facts.
  const budget = model.games.length <= 250 ? 100000 : model.games.length <= 1000 ? 200000 : 320000;
  const size = Buffer.byteLength(html);
  if (size >= budget) throw new Error(`Observation explorer exceeds budget: ${size} bytes (must be below ${budget})`);
  return html;
}
export function linkObservationExplorer(template, model = null) {
  const marker = '<div class="section"><label for="mode">';
  if (template.split(marker).length !== 2) throw new Error('Observation entry anchor missing or ambiguous');
  const catalog = model === null ? OBSERVATION_CATALOG_ID : model.catalog;
  const binding = bindings.get(catalog);
  if (!binding || (model !== null && (model.version !== OBSERVATION_VERSION || model.evidence !== binding.evidence)))
    throw new Error('Inline observation/release revision mismatch');
  const entry = `<p class="storefront-links"><a id="observation-explorer-entry" data-observation-version="${OBSERVATION_VERSION}" data-observation-catalog="${catalog}" data-observation-evidence="${binding.evidence}" href="./observations.html" target="_blank" rel="noopener noreferrer">Explore gameplay facts (new tab)</a></p>`;
  // A compact, version-pinned positive-fact subset helps players inspect
  // shared recorded mechanics in recommendation cards. It is neither a
  // ranking input nor a claim of full-game feature coverage.
  let inline = '';
  if (model !== null) {
    const subset = { version: model.version, catalog: model.catalog, evidence: model.evidence,
      games: model.games.filter(game => game.facts.length).map(game => ({
        id: game.id, facts: game.facts.map(fact => ({ id: fact.id, label: fact.label })),
      })) };
    const payload = observationJSON(subset);
    if (Buffer.byteLength(payload) > 20000) throw new Error('Inline observation payload exceeds 20 kB');
    inline = '<script id="inline-gameplay-facts" type="application/json">' + payload + '</script>\n';
  }
  return template.replace(marker, entry + '\n' + inline + marker);
}
