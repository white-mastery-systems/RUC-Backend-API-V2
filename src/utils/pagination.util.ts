export function getPaginationMetadata(
  totalRecords: number,
  skip: number,
  limit: number,
) {
  const currentPage = Math.floor(skip / limit) + 1;
  return {
    totalRecords,
    recordCount: Math.min(limit, totalRecords - (currentPage - 1) * limit),
    recordsPerPage: limit,
    totalPages: Math.ceil(totalRecords / limit),
    currentPage,
  };
}
