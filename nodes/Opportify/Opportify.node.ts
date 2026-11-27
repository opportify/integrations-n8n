import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { emailDescription } from './resources/email';
import { ipDescription } from './resources/ip';
import { fraudProtectionDescription } from './resources/fraudProtection';

export class Opportify implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Opportify',
		name: 'opportify',
		icon: { light: 'file:../../icons/opportify.svg', dark: 'file:../../icons/opportify.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Validate emails, analyze IP addresses and score form submissions for fraud risk with the Opportify API',
		defaults: {
			name: 'Opportify',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'opportifyApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://api.opportify.ai',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Email Insight',
						value: 'email',
					},
					{
						name: 'Fraud Protection',
						value: 'fraudProtection',
					},
					{
						name: 'IP Insight',
						value: 'ip',
					},
				],
				default: 'email',
			},
			...emailDescription,
			...ipDescription,
			...fraudProtectionDescription,
		],
	};
}
