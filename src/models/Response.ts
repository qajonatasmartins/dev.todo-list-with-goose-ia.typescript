/**
 * Interface padrão para respostas da API
 */
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

/**
 * Interface para respostas paginadas
 */
export interface ApiPaginatedResponse<T = any> extends ApiResponse<T[]> {
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

/**
 * Interface para erros da API
 */
export interface ApiError {
  code: string;
  message: string;
  details?: any;
}