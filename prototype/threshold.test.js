const assert = require("node:assert/strict");
const {threshold}=require("./threshold.js");
const cases=[
  [
    {
      "denominator": 9,
      "numerator": 1,
      "divisor": 2,
      "strict": true,
      "observed": 5
    },
    "met",
    5
  ],
  [
    {
      "denominator": 10,
      "numerator": 1,
      "divisor": 2,
      "strict": true,
      "observed": 5
    },
    "not_met",
    6
  ],
  [
    {
      "denominator": 10,
      "numerator": 1,
      "divisor": 2,
      "observed": 5
    },
    "met",
    5
  ],
  [
    {
      "denominator": 10,
      "numerator": 2,
      "divisor": 3,
      "observed": 6
    },
    "not_met",
    7
  ],
  [
    {
      "denominator": 9,
      "numerator": 2,
      "divisor": 3,
      "observed": 6
    },
    "met",
    6
  ],
  [
    {
      "denominator": null,
      "numerator": 1,
      "divisor": 2,
      "observed": 5
    },
    "unknown"
  ],
  [
    {
      "denominator": 9,
      "numerator": 1,
      "divisor": 2
    },
    "unknown"
  ],
  [
    {
      "denominator": 0,
      "numerator": 1,
      "divisor": 2,
      "observed": 0
    },
    "invalid"
  ],
  [
    {
      "denominator": 9,
      "numerator": 1,
      "divisor": 2,
      "observed": 10
    },
    "invalid"
  ],
  [
    {
      "denominator": 9,
      "numerator": 1,
      "divisor": 0,
      "observed": 1
    },
    "invalid"
  ],
  [
    {
      "denominator": 9,
      "numerator": 1,
      "divisor": 2,
      "observed": 1.5
    },
    "invalid"
  ],
  [
    {
      "denominator": 9007199254740991,
      "numerator": 2,
      "divisor": 3,
      "observed": 9007199254740991
    },
    "met",
    6004799503160661
  ]
];
for(const [input,status,required] of cases){assert.deepEqual(threshold(input),required==null?{status}:{status,required});}
console.log(cases.length+" synthetic cases passed");

// Missing ratios must not be interpreted as a failed threshold.
assert.deepEqual(threshold({denominator:9,observed:5}),{status:"unknown"});
assert.deepEqual(threshold({denominator:9,numerator:1,observed:5}),{status:"unknown"});
// Strictly more than 100% is impossible, including at the safe integer boundary.
assert.deepEqual(threshold({denominator:Number.MAX_SAFE_INTEGER,numerator:1,divisor:1,strict:true,observed:Number.MAX_SAFE_INTEGER}),{status:"not_met",impossible:true});
assert.deepEqual(threshold({denominator:9,numerator:1,divisor:1,observed:9}),{status:"met",required:9});
console.log("4 additional boundary cases passed");
