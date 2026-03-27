const { execFileSync } = require("child_process");
const path = require("path");

const IMAGE = process.env.SSLCOM_IMAGE || "ghcr.io/sslcom/codesigner:latest";
const CREDENTIAL_ID = "d891f7ce-92db-4eee-bb92-3c9b5cbd4255";

function requireEnv(name) {
	const value = process.env[name];
	if (!value) {
		throw new Error(`Missing required environment variable: ${name}`);
	}
	return value;
}

exports.default = async function (configuration) {
	const filePath = configuration.path;
	const fileDir = path.dirname(filePath);
	const fileName = path.basename(filePath);

	requireEnv("SSLCOM_USERNAME");
	requireEnv("SSLCOM_PASSWORD");
	requireEnv("SSLCOM_TOTP_SECRET");

	const args = [
		"run",
		"--rm",
		"-v",
		`${fileDir}:/input`,
		"-e",
		`USERNAME=${process.env.SSLCOM_USERNAME}`,
		"-e",
		`PASSWORD=${process.env.SSLCOM_PASSWORD}`,
		"-e",
		`CREDENTIAL_ID=${CREDENTIAL_ID}`,
		"-e",
		`TOTP_SECRET=${process.env.SSLCOM_TOTP_SECRET}`,
		"-e",
		"ENVIRONMENT_NAME=PROD",
		IMAGE,
		"sign",
		"-input_file_path=/input/" + fileName,
		"-override",
	];

	execFileSync("docker", args, { stdio: "inherit" });
};
