import { Problem } from '../models/Problem.js';
import { Progress } from '../models/Progress.js';
import { createCatalog } from './catalog.js';
import { createProgressService } from './progress.js';

// One catalog cache and one progress service for the whole API process.
export const catalog = createCatalog({ Problem });
export const progressService = createProgressService({ Progress });
