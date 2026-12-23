export type ParkingApiErrorCode =
  | 'NETWORK_ERROR'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'WINDOW_FULL'
  | 'INSUFFICIENT_CAPACITY'
  | 'WINDOW_ALREADY_STARTED'
  | 'BOOKING_ALREADY_CANCELLED'
  | 'INVALID_STATE'

export class ParkingApiError extends Error {
  readonly code: ParkingApiErrorCode
  readonly statusCode: number
  readonly retryable: boolean

  constructor(
    code: ParkingApiErrorCode,
    message: string,
    statusCode: number,
    retryable = false,
  ) {
    super(message)
    this.name = 'ParkingApiError'
    this.code = code
    this.statusCode = statusCode
    this.retryable = retryable
  }
}

export function isParkingApiError(error: unknown): error is ParkingApiError {
  return error instanceof ParkingApiError
}
