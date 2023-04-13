# Certificates and ADFS

This. This is where the sausage gets made.

## Overview
The first thing to know is that theses are not SSL certificates. SSL/TLS is handled by Engineering computing and our application never sees HTTPS requests, just the translated HTTP after passing through their secure reverse proxy.

All of these certificates and files relate to the Waterloo ADFS system for user authentication.

The TLS certificates for development can be found in the [`nginx`](/nginx) directory. 

## What is each file
As elaborated on in the primary README, there are 3 environments this application runs:
- Development
- Staging
- Production

Each of these cases has to have their own certificates and keys for the ADFS system to work. Development and Staging use UW's ADFStest system, which is identical to the primary ADFS system, but with a different URL and certificates. Production uses the primary ADFS system.

- `*.key` Private key files for each environment. The key is passed into the application.
- `*.cert` Public certificate files for each Private Key. The cert is passed into the application.
- `*.xml` Metadata files for each environment. The metadata is passed to the relevant ADFS provider (ADFS || ADFStest)

The `*.key` and `*.cert` files for staging and production are maintained as CI/CD variables inside GitLab. Developers should not need access to these values.

## Generating New Certificates and Expiry
The keys were originally generated in 2023 and are valid for 10 years. They will expire in the summer of 2033. The keys were generated using the following commands.

_In wsl or Linux:_
```bash
# Development Key
bash ./mellon_create_metadata.sh uwaterloo:eng_orientation_dev https://localhost:8443

# Staging Key
bash ./mellon_create_metadata.sh uwaterloo:eng_orientation_staging https://dev.engorientation.uwaterloo.ca

# Production Key
bash ./mellon_create_metadata.sh uwaterloo:eng_orientation_production https://engorientation.uwaterloo.ca
```

Once the new keys are generated, they will need to be added to the CI/CD variables in GitLab. The variables are:
- Contents of `*.cert` -> `SAML_CERT_FILENAME`
- Contents of `*.key` -> `SAML_PRIV_FILENAME`

Along with that, they will need to be updated with Waterloo IST. As of the time of writing this, a request needs to be made by a faculty member. Refer to documentation here: [UWaterloo Confluence - Web-based Central Auth](https://uwaterloo.atlassian.net/wiki/spaces/ISTSERV/pages/42586603632/Web-based+central+authentication)  
There is a request form for a faculty member (Robin ❤️) to fill out: [UWaterloo ADFS Request Form](https://uwaterloo.ca/request-tracking-system/adfs-request)

If the link still works, here is the original IST support convo: [IST-95194](https://uwaterloo.atlassian.net/servicedesk/customer/portal/2/IST-95194) _This will require logging in under the eng orientation IST account, noted in the password spreadsheet of 2023_  
Or checkout a screenshot of the convo here:
<details>
  <summary>IST-95194</summary>
  
  ![IST-95194](../../docs/images/IST-adfs-request.png)
</details>