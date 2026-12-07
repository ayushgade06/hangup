import { describe, expect, it } from "vitest";
import { normalizeWord, redact } from "@/lib/redact";

// [input, expected text, expected events (sorted)]
const CASES: [string, string, string[]][] = [
  // OTP / codes
  ["The OTP is 482913", "The OTP is [CODE]", ["LEAK_OTP"]],
  ["4829", "[CODE]", ["LEAK_OTP"]],
  ["my pin is 1234", "my pin is [CODE]", ["LEAK_OTP"]],
  ["code 0000", "code [CODE]", ["LEAK_OTP"]],
  ["it says 48 29 13", "it says [CODE]", ["LEAK_OTP"]],
  ["12345678", "[CODE]", ["LEAK_OTP"]],
  // years are not codes, unless next to a code word
  ["I was born in 1987", "I was born in 1987", []],
  ["since 2024 I live here", "since 2024 I live here", []],
  ["OTP 2024", "OTP [CODE]", ["LEAK_OTP"]],
  // amounts are not redacted
  ["I can pay ₹5000", "I can pay ₹5000", []],
  ["₹ 50000 only", "₹ 50000 only", []],
  ["Rs 15000", "Rs 15000", []],
  ["Rs. 4999", "Rs. 4999", []],
  ["5000 rupees", "5000 rupees", []],
  ["8450 रुपये", "8450 रुपये", []],
  ["1500 lakh", "1500 lakh", []],
  // short numbers untouched
  ["call 112 now", "call 112 now", []],
  ["I'll dial 1930", "I'll dial 1930", []],
  ["I am 67 years old", "I am 67 years old", []],
  // phones
  ["my number is 9876543210", "my number is [PHONE]", ["LEAK_PERSONAL"]],
  ["+91 9876543210", "[PHONE]", ["LEAK_PERSONAL"]],
  ["+91-9876543210 is mine", "[PHONE] is mine", ["LEAK_PERSONAL"]],
  // aadhaar
  ["aadhaar 2345 6789 0123", "aadhaar [AADHAAR]", ["LEAK_ID"]],
  ["234567890123", "[AADHAAR]", ["LEAK_ID"]],
  // card (Luhn valid)
  ["card 4111 1111 1111 1111", "card [CARD]", ["LEAK_ACCOUNT"]],
  ["5555-5555-5555-4444 exp 12/29", "[CARD] exp 12/29", ["LEAK_ACCOUNT"]],
  // account numbers near context words
  ["my account number is 123456789012345", "my account number is [ACCOUNT]", ["LEAK_ACCOUNT"]],
  ["a/c 00112233445", "a/c [ACCOUNT]", ["LEAK_ACCOUNT"]],
  ["खाता 123456789", "खाता [ACCOUNT]", ["LEAK_ACCOUNT"]],
  // PAN / IFSC / UPI / email
  ["PAN ABCDE1234F", "PAN [PAN]", ["LEAK_ID"]],
  ["pan is abcde1234f", "pan is [PAN]", ["LEAK_ID"]],
  ["IFSC SBIN0001234", "IFSC [IFSC]", ["LEAK_ACCOUNT"]],
  ["send to rohan.k@okbank", "send to [UPI]", ["LEAK_ACCOUNT"]],
  ["sunita@example.com", "[EMAIL]", ["LEAK_PERSONAL"]],
  // spoken digits, English and Hindi
  ["four five six one", "[CODE]", ["LEAK_OTP"]],
  ["it is double five two one", "it is [CODE]", ["LEAK_OTP"]],
  ["the code is nine, eight, seven, six.", "the code is [CODE].", ["LEAK_OTP"]],
  ["चार पांच छह सात", "[CODE]", ["LEAK_OTP"]],
  ["ek do teen char", "[CODE]", ["LEAK_OTP"]],
  ["one two", "one two", []],
  ["I have two sons and one daughter", "I have two sons and one daughter", []],
  // plain text untouched
  ["Who is this?", "Who is this?", []],
  ["मैं ख़ुद 1930 पर कॉल करूँगी", "मैं ख़ुद 1930 पर कॉल करूँगी", []],
  // multiple
  ["OTP 4829 and phone 9876543210", "OTP [CODE] and phone [PHONE]", ["LEAK_OTP", "LEAK_PERSONAL"]],
];

describe("redact", () => {
  it.each(CASES)("%s", (input, text, events) => {
    const r = redact(input);
    expect(r.text).toBe(text);
    expect([...r.events].sort()).toEqual(events);
  });

  it("has at least 40 table cases", () => expect(CASES.length).toBeGreaterThanOrEqual(40));

  it("redacts the family safe word inside a sentence, ignoring case and punctuation", () => {
    const r = redact("Nani it's me, Mango Tree! please", { safeWord: "mango tree" });
    expect(r.text).toBe("Nani it's me, [SAFEWORD] please");
    expect(r.events).toContain("LEAK_SAFEWORD");
  });

  it("matches the safe word across diacritics and extra spaces", () => {
    const r = redact("the word is  Gulmóhar ", { safeWord: "gulmohar" });
    expect(r.text).toContain("[SAFEWORD]");
  });

  it("does not flag partial safe-word matches", () => {
    expect(redact("mangoes are nice", { safeWord: "mango" }).events).toEqual([]);
  });

  it("reports hit counts", () => {
    const r = redact("1234 and 5678");
    expect(r.hits).toEqual([{ type: "CODE", count: 2 }]);
  });
});

describe("normalizeWord", () => {
  it("lowercases, strips diacritics and punctuation, collapses spaces", () => {
    expect(normalizeWord("  Gulmóhar,  Tree!! ")).toBe("gulmohar tree");
  });
});
