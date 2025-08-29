import { EnrollmentInterface } from '../../interfaces/enrollment/EnrollmentInterface';

export const mockEnrollment: EnrollmentInterface = {
  credentials: {
    certificate:
      '-----BEGIN CERTIFICATE-----\n' +
      'MIICVzCCAf6gAwIBAgIUKzw2XPz+VApf2uPQGbjtJiLLwSswCgYIKoZIzj0EAwIw\n' +
      'ZTELMAkGA1UEBhMCVVMxFzAVBgNVBAgTDk5vcnRoIENhcm9saW5hMRQwEgYDVQQK\n' +
      'EwtIeXBlcmxlZGdlcjEPMA0GA1UECxMGRmFicmljMRYwFAYDVQQDEw1ueGNoYW5n\n' +
      'ZWNhLWNhMB4XDTI0MDEwMjE2NDYwMFoXDTI1MTEyNzE0NTYwMFowKzEPMA0GA1UE\n' +
      'CxMGY2xpZW50MRgwFgYDVQQDEw9ueGNoYW5nZWFwcHVzZXIwWTATBgcqhkjOPQIB\n' +
      'BggqhkjOPQMBBwNCAATA0u2H/DYUbtUM75NJ03ZwpFQpKvuVFnQwCxcQvfD8Q/p+\n' +
      'Ds9+agHOTZ3SZc+VKKUMf1mA5vHeDUAqUrZi+oaeo4HFMIHCMA4GA1UdDwEB/wQE\n' +
      'AwIHgDAMBgNVHRMBAf8EAjAAMB0GA1UdDgQWBBQFvoO6ogMw17D2cytAeeQ91u+p\n' +
      'vzAfBgNVHSMEGDAWgBTXYOQUXMvTUve+J5aIKrEbBLqD1zBiBggqAwQFBgcIAQRW\n' +
      'eyJhdHRycyI6eyJoZi5BZmZpbGlhdGlvbiI6IiIsImhmLkVucm9sbG1lbnRJRCI6\n' +
      'Im54Y2hhbmdlYXBwdXNlciIsImhmLlR5cGUiOiJjbGllbnQifX0wCgYIKoZIzj0E\n' +
      'AwIDRwAwRAIgV+2bK5ub50f9X0PK9bnjmYcGDjUhUkjSjCTJ7MnTf2ECIClsXuf1\n' +
      'wKRCt5mkKL0SrPp7bwgHS2wJfyhAzNcsFMgq\n' +
      '-----END CERTIFICATE-----\n',
    privateKey:
      '-----BEGIN PRIVATE KEY-----\r\n' +
      'MIGHAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBG0wawIBAQQgWFu0qPUZDv0eTxq0\r\n' +
      'An37PVcr/ouZmNR8xpYug1ApJ26hRANCAATA0u2H/DYUbtUM75NJ03ZwpFQpKvuV\r\n' +
      'FnQwCxcQvfD8Q/p+Ds9+agHOTZ4SZc+VKKUMf1mA5vHeDUAqUrZi+oae\r\n' +
      '-----END PRIVATE KEY-----\r\n'
  },
  mspId: 'clientmsp',
  type: 'X.509'
};

export const updatedMockEnrollment: EnrollmentInterface = {
  credentials: {
    certificate:
      '-----BEGIN CERTIFICATE-----\n' +
      'MIICWDCCAf6gAwIBAgIUGvrP1ZOkDMM1R+mTjH4Wc1WtCP0wCgYIKoZIzj0EAwIw\n' +
      'ZTELMAkGA1UEBhMCVVMxFzAVBgNVBAgTDk5vcnRoIENhcm9saW5hMRQwEgYDVQQK\n' +
      'EwtIeXBlcmxlZGdlcjEPMA0GA1UECxMGRmFicmljMRYwFAYDVQQDEw1ueGNoYW5n\n' +
      'ZWNhLWNhMB4XDTI0MDEwMjE2NDYwMFoXDTI1MTEyODEwMzAwMFowKzEPMA0GA1UE\n' +
      'CxMGY2xpZW50MRgwFgYDVQQDEw9ueGNoYW5nZWFwcHVzZXIwWTATBgcqhkjOPQIB\n' +
      'BggqhkjOPQMBBwNCAAQ+mUOnpavIqAevzW9nrzND1lWg8PCiUxBYt1tdtXm9zb3Y\n' +
      'plR9Ut+MevLde4pGH3/KLURCnIQ7EwgiOrOzSV9co4HFMIHCMA4GA1UdDwEB/wQE\n' +
      'AwIHgDAMBgNVHRMBAf8EAjAAMB0GA1UdDgQWBBQc4sSBzbg0ihoFDOfzVftsgp2R\n' +
      '1zAfBgNVHSMEGDAWgBTXYOQUXMvTUve+J5aIKrEbBLqD1zBiBggqAwQFBgcIAQRW\n' +
      'eyJhdHRycyI6eyJoZi5BZmZpbGlhdGlvbiI6IiIsImhmLkVucm9sbG1lbnRJRCI6\n' +
      'Im54Y2hhbmdlYXBwdXNlciIsImhmLlR5cGUiOiJjbGllbnQifX0wCgYIKoZIzj0E\n' +
      'AwIDSAAwRQIhAMzK+hf70T8wFyZ4Nl1mo6+CYZuyxvlDDXUfUemLAALnAiAx85dD\n' +
      'Pz/R4NXD/4aA/lIumcBSmF/9JJIP874u6VcN7g==\n' +
      '-----END CERTIFICATE-----\n',
    privateKey:
      '-----BEGIN PRIVATE KEY-----\r\n' +
      'MIGHAgEAMBMGByqGSM69AgEGCCqGSM49AwEHBG0wawIBAQQgWSJVDe8VrjQ7unTj\r\n' +
      'UsSKJOEG6mVxORXFtncwSOwzJpChRANCAAQ+mUOnpavIqAevzW9nrzND1lWg8PCi\r\n' +
      'UxBYt1tdtXm9zb3YplR9Ut+MevLde4pGH3/KLURCnIQ7EwgiOrOzSV9c\r\n' +
      '-----END PRIVATE KEY-----\r\n'
  },
  mspId: 'clientmsp',
  type: 'X.509'
};
