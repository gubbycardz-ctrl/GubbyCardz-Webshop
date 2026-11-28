import { describe, expect, it } from "vitest";
import { readSmtpConfig } from "./smtp-config";

const complete = {
  MAIL_SMTP_HOST: "smtp.example.com",
  MAIL_SMTP_PORT: "465",
  MAIL_SMTP_USER: "shop@example.com",
  MAIL_SMTP_PASSWORD: "secret",
  MAIL_FROM: "GubbyCardz <shop@example.com>",
};

describe("readSmtpConfig", () => {
  it("reads a complete configuration", () => {
    expect(readSmtpConfig(complete)).toEqual({
      host: "smtp.example.com",
      port: 465,
      user: "shop@example.com",
      password: "secret",
      from: "GubbyCardz <shop@example.com>",
    });
  });

  it("takes an optional reply-to address", () => {
    expect(readSmtpConfig({ ...complete, MAIL_REPLY_TO: "hallo@example.com" })?.replyTo).toBe("hallo@example.com");
  });

  it("returns null when anything is missing, so the shop simply sends no mail", () => {
    expect(readSmtpConfig({})).toBeNull();
    expect(readSmtpConfig({ ...complete, MAIL_SMTP_PASSWORD: undefined })).toBeNull();
    expect(readSmtpConfig({ ...complete, MAIL_SMTP_PASSWORD: "" })).toBeNull();
  });

  it("rejects a port that is not a number", () => {
    expect(readSmtpConfig({ ...complete, MAIL_SMTP_PORT: "abc" })).toBeNull();
  });
});
