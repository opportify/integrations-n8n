import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class OpportifyApi implements ICredentialType {
	name = 'opportifyApi';

	displayName = 'Opportify API';

	icon: Icon = { light: 'file:../icons/opportify.svg', dark: 'file:../icons/opportify.dark.svg' };

	documentationUrl = 'https://github.com/opportify/integrations-n8n?tab=readme-ov-file#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Create or copy a private API key from the API Keys page of your Opportify account (https://app.opportify.ai/api-keys/list)',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-opportify-token': '={{$credentials.apiKey}}',
			},
		},
	};

	// Lightweight auth check that does not consume credits.
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.opportify.ai/insights/v1',
			url: '/email/auth',
			method: 'POST',
		},
	};
}
