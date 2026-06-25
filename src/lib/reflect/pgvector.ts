// pgvector helpers.
//
// The `embedding` column is an Unsupported type in Prisma, so we read and write
// it through raw SQL. pgvector accepts a text literal of the form "[a,b,c]";
// pass it as a bound parameter and cast to ::vector at the call site.

export const EMBEDDING_DIMENSIONS = 1536;

/** Format a numeric embedding as a pgvector text literal, e.g. "[0.1,0.2,...]". */
export function toSqlVector(values: number[]): string {
  return `[${values.join(",")}]`;
}
