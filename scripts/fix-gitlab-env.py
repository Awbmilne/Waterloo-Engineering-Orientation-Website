import argparse
import requests
from tabulate import tabulate

def get_environments(token):
    # Get the environments data from GitLab
    url = "https://gitlab.com/api/v4/projects/45548455/environments"
    headers = {"PRIVATE-TOKEN": token}
    response = requests.get(url, headers=headers)
    data = response.json()
    # Create a list of environment names and IDs
    environments=[]
    for environment in data:
        environments.append({
            "name": environment["name"],
            "id": environment["id"],
            "state": environment["state"],
        })
    return environments

def list_environments(args):
    environments = get_environments(args.token)
    # Create a table of environment names and IDs
    table = []
    for environment in environments:
        table.append([environment["name"], environment["id"], environment["state"]])
    
    # Print the table
    print(tabulate(table, headers=["Environment Name", "Environment ID", "Environment State"], tablefmt="grid"))


def remove_environment(args):
    environments = get_environments(args.token)
    # Find the environment by name or ID
    environment = None
    if args.name:
        for env in environments:
            if env["name"] == args.name:
                environment = env
                break
    elif args.id:
        for env in environments:
            if env["id"] == args.id:
                environment = env
                break
    else:
        # Unreachable due to ArgParse
        print("Run Flow Error")
        exit(1)
        
    
    url = "https://gitlab.com/api/v4/projects/45548455/environments/" + str(environment["id"])
    headers = {"PRIVATE-TOKEN": args.token}
    
    # Stop the environment if not stopped
    if environment["state"] != "stopped":
        response = requests.post(url + "/stop", headers=headers, json={"force": True})
        if response.status_code == 200:
            print(f"Environment \"{environment['name']}\" stopped successfully.")
        else:
            print(f"Failed to stop environment \"{environment['name']}\".")
            print(response.text)
    
    # Delete the environment
    response = requests.delete(url, headers=headers)
    if response.status_code == 204:
        print(f"Environment \"{environment['name']}\" deleted successfully.")
    else:
        print(f"Failed to delete environment \"{environment['name']}\".")
        print(response.text)
    

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=
"""
GitLab Environment Manager

Handles listing and removing GitLab environments for the Engineering Orientation Website. \
This is useful for removing environments that are stuck in a bad state. If you run a deployment, \
either staging or production, and the controls do not appear in the GitLab UI, \
you can use this script to remove the "broken" environment and re-deploy. This should \
re-create the environments in GitLabs databases and allow the controls to re-appear in the UI.
""", formatter_class=argparse.RawTextHelpFormatter)
    subparsers = parser.add_subparsers(title="subcommands", dest="subcommand")
    
    # Subparser for listing environments
    list_parser = subparsers.add_parser("list", help="List GitLab environments")
    list_parser.add_argument("-t", "--token", help="GitLab Token", required=True)
    list_parser.set_defaults(func=list_environments)

    # Subparser for removing an environment
    remove_parser = subparsers.add_parser("remove", help="Remove a GitLab environment by Name or ID")
    remove_parser.add_argument("-t", "--token", help="GitLab Token", required=True)
    remove_group = remove_parser.add_mutually_exclusive_group(required=True)
    remove_group.add_argument("-n", "--name", help="Environment Name")
    remove_group.add_argument("-i", "--id", help="Environment ID")
    remove_parser.set_defaults(func=remove_environment)

    args = parser.parse_args()

    if args.subcommand is None:
        parser.print_help()
    else:
        args.func(args)
