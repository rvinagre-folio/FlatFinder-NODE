import { AppError } from "./AppError";

export function durationToMilliseconds(duration: string): number {
  const regex = /^(\d+)([dhm])$/;
  const match = duration.match(regex);

  if (!match) {
    throw new AppError(`Invalid duration format: ${duration}. Use formats like: '7d', '2h' or '15m'`);
  }

  const value = parseInt(match[1], 10);
  const unit = match[2];

  switch (unit) {
    case 'd': //Dias
      return value * 24 * 60 * 60 * 1000;
    case 'h': //Horas
      return value * 60 * 60 * 1000;
    case 'm': //Minutos
      return value * 60 * 1000;
    default:
      throw new AppError('Unknown time unit.');
  }
}

export function getFutureDate(duration: string): Date {
  const ms = durationToMilliseconds(duration);
  return new Date(Date.now() + ms);
}