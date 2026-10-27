// Transport only: original JSON values/order remain authoritative; decoded occurrences are independent.
import dictionary from'./dataDictionary.json';import{decodeDictionary}from'../../shared/dataDictionary.js';
export const{contracts,fixtures,lifecycleFixtures,signedOriginals,sourceBodies,lifecycleSchemaPool}=decodeDictionary(dictionary);
