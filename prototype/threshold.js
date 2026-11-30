// Generic arithmetic only; no jurisdiction-specific legal interpretation.
// Ratios are explicit assumptions, never inferred from statutory seat counts.
function threshold({denominator, numerator, divisor, strict=false, observed}={}) {
  if (denominator == null || observed == null) return {status:"unknown"};
  if (![denominator,numerator,divisor,observed].every(Number.isSafeInteger) ||
      denominator<=0 || divisor<=0 || numerator<=0 || numerator>divisor ||
      observed<0 || observed>denominator || typeof strict!=="boolean")
    return {status:"invalid"};
  const product=BigInt(denominator)*BigInt(numerator), d=BigInt(divisor);
  const required=Number(strict ? product/d+1n : (product+d-1n)/d);
  return {status:observed>=required?"met":"not_met",required};
}
if(typeof module!=="undefined") module.exports={threshold};
