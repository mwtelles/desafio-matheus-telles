import { EmailService } from './email.service';
import nodemailer from 'nodemailer';

jest.mock('nodemailer', () => {
  const m = { createTransport: jest.fn() };
  return { __esModule: true, default: m };
});

describe('EmailService', () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    process.env = { ...OLD_ENV };
    jest.clearAllMocks();
  });

  afterEach(() => {
    process.env = OLD_ENV;
  });

  it('usa defaults quando env não está setado', async () => {
    delete process.env.MAIL_HOST;
    delete process.env.MAIL_PORT;
    delete process.env.MAIL_FROM;

    const sendMail = jest.fn().mockResolvedValue({});
    (nodemailer as unknown as { createTransport: jest.Mock }).createTransport.mockReturnValue({ sendMail });

    const svc = new EmailService();
    await svc.send('dest@example.com', 'Assunto', 'Corpo');

    expect(
      (nodemailer as unknown as { createTransport: jest.Mock }).createTransport
    ).toHaveBeenCalledWith({
      host: 'mailhog',
      port: 1025,
      secure: false,
    });

    expect(sendMail).toHaveBeenCalledWith({
      from: 'no-reply@bankme.local',
      to: 'dest@example.com',
      subject: 'Assunto',
      text: 'Corpo',
    });
  });

  it('respeita MAIL_HOST/MAIL_PORT/MAIL_FROM e propaga erro', async () => {
    process.env.MAIL_HOST = 'smtp.example.com';
    process.env.MAIL_PORT = '2525';
    process.env.MAIL_FROM = 'noreply@example.com';

    const err = new Error('smtp fail');
    const sendMail = jest.fn().mockRejectedValue(err);
    (nodemailer as unknown as { createTransport: jest.Mock }).createTransport.mockReturnValue({ sendMail });

    const svc = new EmailService();

    await expect(svc.send('x@y.com', 'S', 'T')).rejects.toThrow('smtp fail');

    expect(
      (nodemailer as unknown as { createTransport: jest.Mock }).createTransport
    ).toHaveBeenCalledWith({
      host: 'smtp.example.com',
      port: 2525,
      secure: false,
    });

    expect(sendMail).toHaveBeenCalledWith({
      from: 'noreply@example.com',
      to: 'x@y.com',
      subject: 'S',
      text: 'T',
    });
  });
});
