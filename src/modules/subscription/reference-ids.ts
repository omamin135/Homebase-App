// Fixed Ids of the seeded Subscription_Status and Subscription_IntervalUnit
// rows. They must match the seed migration (drizzle/*_seed_subscription_reference.sql)
// and never change: other rows reference them, and they must be the same on
// every install and in every backup.

export const StatusId = {
  Active: '652514f4-734d-4709-8eca-952e37d511d6',
  Paused: '87372ff0-c4c4-437e-ab83-76f4afa1a24f',
  Cancelled: '2957d924-7372-4f5a-9ebe-a33956b64899',
} as const;

export const IntervalUnitId = {
  Week: 'b923f582-69b9-4791-9277-299cb01be604',
  Month: '0ff878c5-8923-4d5a-9170-afe08829bfc1',
  Year: '87931942-b039-4dc0-bece-7aca027918f9',
} as const;
