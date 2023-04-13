# Deploying the Application

- [Deploying the Application](#deploying-the-application)
  - [Types of Deployment](#types-of-deployment)
    - [Development](#development)
    - [Staging](#staging)
    - [Production](#production)
  - [Killing Deploments](#killing-deploments)
  - [CI/CD Configuration](#cicd-configuration)
  - [How it Works](#how-it-works)
    - [Development](#development-1)
    - [Staging and Production](#staging-and-production)
  - [Known Issues](#known-issues)

## Types of Deployment
This application has multiple parts and is designed to be deployed in a number of ways:
- Development: A full stack application runs on the developers local system using docker-compose
- Staging: The Client and Server applications are run on a remote server hosted by the university, under the [https://dev.engorientation.uwaterloo.ca](https://dev.engorientation.uwaterloo.ca) URL.
- Production: The Client and Sevrer applications are run on remote server hosted by the university, under the [https://engorientation.uwaterloo.ca](https://engorientation.uwaterloo.ca) URL.

### Development
Refer to the [README](/README.md) for handling development.

### Staging
Staging deployment is handled exclusively by Gitlab CI/CD. Any staging deployment must be triggered manually from the CI/CD panel in GitLab. GitLab will offer to deploy any commit that is under a merge-request and is not on the `main` branch. This prevents accidental confusion with production and forces users to format their commits and major changes into merge-requests. The staging deployment is hosted on the university's servers and is available at [https://dev.engorientation.uwaterloo.ca](https://dev.engorientation.uwaterloo.ca).

### Production
Production deployment, much like Staging, is handled exclusively by Gitlab CI/CD. Any production deployment must be triggered manually from the CI/CD panel in GitLab. GitLab will offer to deploy any commit that is on the `main` branch. This prevents accidental confusion with Staging. The production deployment is hosted on the university's servers and is available at [https://engorientation.uwaterloo.ca](https://engorientation.uwaterloo.ca).

**__BE VERY CAREFUL DOING A PRODUCTION DEPLOYMENT. ENSURE THE APPLICATION IS DEPLOYED TO STAGING AND TESTED FIRST!!__**

## Killing Deploments
Staging and Production deployments can be killed using [GitLab Environments](https://gitlab.com/eng-frosh-website/eng-orientation-website/-/environments). Open the [environments panel](https://gitlab.com/eng-frosh-website/eng-orientation-website/-/environments) for the repository and select `STOP` to kill that environment. This will trigger the `kill-staging`\\`kill-production` CI/CD job to take down the relevant environment.

## CI/CD Configuration
As part of the GitLab CI/CD system, there are 2 configuration locations:

-  [`.gitlab-ci.yml`](./.gitlab-ci.yml): Contains the CI/CD instructions
-  Gitlab CI/C Variables: Contains the sensitive parameters for the applications' build and runtime.

The [`.gitlab-ci.yml`](./.gitlab-ci.yml) is rather long and complex, but can be understood using [GitLab's CI/CD manual](https://docs.gitlab.com/ee/ci/README.html).

The CI/CD environment variables are viewable on GitLab under the [project -> settings -> CI/CD](https://gitlab.com/eng-frosh-website/eng-orientation-website/-/settings/ci_cd). These variables are used by the CI/CD system to build and deploy the application. Each variable is explained below:

| Variable Name | Description | Value Type |
| ------------- | ----------- | ---------- |
| ADFS_CERT_FILENAME | The filename of the ADFS certificate file. This file is used to verify the ADFS server's identity. | Either `server\certs\WaterlooADFS.crt` or `server\certs\WaterlooADFStest.crt` based on Staging or Production|
| NODE_ENV_CLIENT_FILENAME | The filename of the Node .env to use for the client application.| File type: Stores the entire environment file to keep the values safe. |
| NODE_ENV_SERVER_FILENAME | The filename of the Node .env to use for the server application.| File type: Stores the entire environment file to keep the values safe. |
| SAML_CERT_FILENAME       | The SAML service Certificate for the Server application. This is the certificate used by ADFS to identify this application. | File type: Stores the entire certificate file to keep the values safe. |
| SAML_PRIV_FILENAME       | The SAML service Private Key. Used to encrypt the communication between the server and ADFS. | File type: Stores the entire private key file to keep the values safe. |
| SSH_KNOWN_HOSTS          | SSH known hosts file that contains the public keys for University server. Maintains the authenticity of the connection between GitLab CI/CD container and the University Server. | File type: Stores the entire known hosts file to keep the values safe. |
| SSH_PRIVATE_KEY          | SSH private key used to connect to the University server. | File type: Stores the entire private key file to keep the values safe. |


## How it Works
### Development
First, lets look at the development "deployement". The goal of this "deployment" is for the developer to be able to work on the website on their local machine. In order to do so, a number of applications need to be running (front-end, back-end, SQL server, reverse-proxy). As this would be cumbersome to launch and tear down manually, a docker-compose file is used to run an instance of each of the applications locally. The docker-compose file can be found at ./[`docker-compose.yml`](./docker-compose.yml), along with the dockerfile used for the NODE applications that includes file permissions corrections ([`./Dockerfile.node](./Dockerfile.node))

To make life even easier for developers who are not very familiar with docker and docker-compose, a VsCode Debugging configuration is provided. This simply tells VsCode to run `docker-compose up` with the above mentioned `.yml` file, and then `docker-compose down` when the debugging session is quit. The debugging configurations can be found in [`.\.vscode\launch.json`](.vscode\launch.json) with the tasks referenced being located in [`.vscode\tasks.json`](.vscode\tasks.json).

### Staging and Production
Staging and Production operate identically, the only difference being the target destinations for the CI/CD to push the updated code.

Day-to-Day running of the website is monitored by [PM2](https://pm2.keymetrics.io/). PM2 ensures that the application doesn't hang, restarts it if the server reboots, and handles code updates. It is specifically designed to manage Node applications.

The goal of the CI/CD is to build the Node applications for the client and api to ensure they operate, then push the code to the university servers and tell PM2 to move to the new Node build.

Refer to the GitLab CI/CD configuration: [`.\.gitlab-ci.yml`](.gitlab-ci.yml)

This build stage runs the build for the client and server applications. Note, the `script:` section.

The deploy stage is more complex as it requires some setup for SSH authentication to the hosting server. Each command to the hosting server is sent over a seperate SSH connection in series. The node applications are stipped through PM2, then the new code is replicated over using [RSync](https://en.wikipedia.org/wiki/Rsync) to save copy time. Once synced, the applications are started again.

The kill stage is optional and triggered manually by the developer on GitHib. It provides an easy access kill-switch in case the website needs to be taken down rapidly. This should not be treated as a fail-safe stop, as it relies on GitLabs, CI/CD, automated SSH, etc, Many things can go wrong.

PM2 on the hosting server should be preconfigured, but in case a reset occurs that clears the config, it will need to be set up again. Refer to 

## Known Issues

1. **GitLab Environments arent visible:** In rare occasions, GitLab gets confused about a deployment environment and stops displaying it in the GitLab web UI. Usually, they are still in the GitLab database and are accessible by the GitLab API. A Python script was written that handles interacting with the GitLab API to list deployments and manually remove them if necessary. If a deployment disappears from GitLab, the best way to fix it is to manually remove via the API and then redeploy from the latest CI/CD pipeline. The script can be found at [`scripts/fix-gitlab-env.py`](/scripts/fix-gitlab-env.py)

2. **PM2 Configuration Reset:** If the PM2 configs are lost on the hosting server, the CI/CD Deploy stages will fail since PM2 doesn't know what application you are referring to. An example of the CI/CD debug output at the error:
    ```
    $ ssh $HOST_ADDRESS "$PM2_PATH stop eng-orientation-client"
    [PM2] Spawning PM2 daemon with pm2_home=/u4/engfoc/.pm2
    [PM2] PM2 Successfully daemonized
    [PM2][ERROR] Process or Namespace eng-orientation-client not found
    Cleaning up project directory and file based variables 00:00
    ERROR: Job failed: exit code 1
    ```
    In order to fix this issues, the configs need to re-created. This will likely need to be done for both Staging and Production.

    **Staging example:**
    ```bash
    # SSH Into the staging server (Borrow SSH cert from CI/CD variables)
    $ ssh engodev@sftp.eng.uwaterloo.ca

    >Last login: Fri Jul  5 00:20:40 2024 from 129.222.194.26
    >FreeBSD 14.0-RELEASE-p3 (GENERIC) #1 releng/14.0-n265398-20fae1e16990: Tue 
    >...

    # Check that the Node application directories exist (ensure 'client' and 'server' appear in the listed directories)
    $ ls ~/www

    >client          node-hello-1    node-hello-2    server          yarn.lock

    # Recreate the Client PM2 configuration
    $ node ~/pm2-local/node_modules/pm2/bin/pm2 serve ~/www/client --name "eng-orientation-client-staging" --port 8010 --spa

    >[PM2] Starting /u2/engodev/www/client/index.html in fork_mode (1 instance)
    >[PM2] Done.
    >┌────┬───────────────────────────────────┬─────────────┬─────────┬─────────┬──────────┬────────┬─────────┬───────────┬──────────┬──────────┬──────────┬─────────┐
    >│ id │ name                              │ namespace   │ version │ mode    │ pid      │ uptime │ Restart │ status    │ cpu      │ mem      │ user     │ watching│
    >├────┼───────────────────────────────────┼─────────────┼─────────┼─────────┼──────────┼────────┼─────────┼───────────┼──────────┼──────────┼──────────┼─────────┤
    >│ 0  │ eng-orientation-client-staging    │ default     │ 5.3.0   │ fork    │ 99026    │ 0s     │ 0       │ online    │ 0%       │ 45.0mb   │ engodev  │ disabled│
    >└────┴───────────────────────────────────┴─────────────┴─────────┴─────────┴──────────┴────────┴─────────┴───────────┴──────────┴──────────┴──────────┴─────────┘

    # Recreate the Server PM2 configuration (cd to server directory is important for .env file recognition)
    $ cd ~/www/server
    $ node ~/pm2-local/node_modules/pm2/bin/pm2 start ./ --name "eng-orientation-server-staging"

    >┌────┬───────────────────────────────────┬─────────────┬─────────┬─────────┬──────────┬────────┬─────────┬───────────┬──────────┬──────────┬──────────┬────────┐
    >│ id │ name                              │ namespace   │ version │ mode    │ pid      │ uptime │ Restart │ status    │ cpu      │ mem      │ user     │ watchin│
    >├────┼───────────────────────────────────┼─────────────┼─────────┼─────────┼──────────┼────────┼─────────┼───────────┼──────────┼──────────┼──────────┼────────┤
    >│ 0  │ eng-orientation-client-staging    │ default     │ 5.3.0   │ fork    │ 99026    │ 1m     │ 0       │ online    │ 0%       │ 58.7mb   │ engodev  │disabled│
    >│ 1  │ eng-orientation-server-staging    │ default     │ 0.1.0   │ fork    │ 157      │ 0s     │ 0       │ online    │ 0%       │ 70.1mb   │ engodev  │disabled│
    >└────┴───────────────────────────────────┴─────────────┴─────────┴─────────┴──────────┴────────┴─────────┴───────────┴──────────┴──────────┴──────────┴────────┘

    # Save the PM2 configuration to persist reboots
    $ node ~/pm2-local/node_modules/pm2/bin/pm2 save

    >[PM2] Saving current process list...
    >[PM2] Successfully saved in /u2/engodev/.pm2/dump.pm2

    # PM2 config can manually be restarted after reboot with...
    $ pm2 resurrect$ node ~/pm2-local/node_modules/pm2/bin/pm2 resurrect

    # PM2 can automatically restart by running the generated command...
    $ node ~/pm2-local/node_modules/pm2/bin/pm2 startup

   >sudo env PATH=$PATH:/usr/local/bin /u2/engodev/pm2-local/node_modules/pm2/bin/pm2 startup rcd -u engodev --hp /u2/engodev
       # ^^^ This command needs to be run by the server admin.

    # The PM2 status can be checked with...
    $ node ~/pm2-local/node_modules/pm2/bin/pm2 status
    ```

    Production is almost identical. Note the below differences:
    - SSH Address: engodev@sftp.eng.uwaterloo.ca -> engfoc@sftp.eng.uwaterloo.ca
    - Client Process Name: `eng-orientation-client-staging` -> `eng-orientation-client`
    - Client Port: `8010` -> `8011`
    - Server Process Name: `eng-orientation-server-staging` -> `eng-orientation-server-staging`

3. **PM2 Not Installed:** If eng computing's hosting server is reconfigured for some reason, it may be complicated to get it working again. This will require some DevOps understanding.

   The current system utilizes a local, portable version of PM2 loaded for each user. This can be found at `~/pm2-local`, specifically `~/pm2-local/node_modules/pm2/bin/pm2` on the `engodev` and `engfoc` users. This is the path used CI/CD for PM2.

   If these local versions of PM2 are missing, they can be replaced with the contents of the `scripts/pm2-local.zip` archive. This is an empty Node project with PM2 installed. It allows the application to be used without globally installing.

   **Example:**
   ```bash
   # Copy the zip file to the user
   $ scp ./scripts/pm2-local.zip engodev@sftp.eng.uwaterloo.ca:~/

   >pm2-local.zip                      100% 8700KB   1.1MB/s   00:07

   # SSH to the host
   $ ssh engodev@sftp.eng.uwaterloo.ca

   # Unzip the archive to the destination folder
   $ rm -r ~/pm2-local
   $ mkdir ~/pm2-local
   $ unzip ~/pm2-local.zip -d ~/pm2-local

   # Ensure that PM2 is usable
   $ node ~/pm2-local/node_modules/pm2/bin/pm2 --version
   
   > 5.3.0
   ```
   