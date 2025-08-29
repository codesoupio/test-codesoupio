import { X509Identity } from 'fabric-network';
import * as FabricCAServices from 'fabric-ca-client';
import { Injectable } from '@nestjs/common';
import { CertificateAuthorityInterface } from '../interfaces/connection-profile/CertificateAuthorityInterface';

@Injectable()
export class FabricCa {
  public async enrollUser(
    userEnrollmentId: string,
    userEnrollmentSecret: string,
    mspid: string,
    caConnectionProfileData: CertificateAuthorityInterface
  ): Promise<X509Identity> {
    const fabricCAServices = new FabricCAServices(
      caConnectionProfileData.url,
      {
        trustedRoots: caConnectionProfileData.tlsCACerts.pem,
        verify: true
      },
      caConnectionProfileData.caName
    );

    const enrollment = await fabricCAServices.enroll({
      enrollmentID: userEnrollmentId,
      enrollmentSecret: userEnrollmentSecret
    });
    const x509Identity: X509Identity = {
      credentials: {
        certificate: enrollment.certificate,
        privateKey: enrollment.key.toBytes()
      },
      mspId: mspid,
      type: 'X.509'
    };

    return x509Identity;
  }
}
