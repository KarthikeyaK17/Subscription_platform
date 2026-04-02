export function calculateUserFunding(amountCents: number, charityPercentage: number) {
  const charityAmount = Math.round(amountCents * (charityPercentage / 100));
  const netAmount = amountCents - charityAmount;

  return {
    charityAmount,
    netAmount,
  };
}

export function calculatePrizePools(netPoolCents: number, rolloverCents: number) {
  // 5-match gets 40% of current pool PLUS full rollover
  // 4-match gets 35% of current pool
  // 3-match gets 25% of current pool
  
  const match5 = Math.floor(netPoolCents * 0.4) + rolloverCents;
  const match4 = Math.floor(netPoolCents * 0.35);
  const match3 = netPoolCents - (Math.floor(netPoolCents * 0.4)) - match4;

  return { 
    total: netPoolCents + rolloverCents, 
    match5, 
    match4, 
    match3 
  };
}
