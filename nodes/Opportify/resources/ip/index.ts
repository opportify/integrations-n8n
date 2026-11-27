import type { INodeProperties } from 'n8n-workflow';
import {
	batchNameField,
	enableRiskReportField,
	jobIdField,
	listValueExpression,
} from '../../shared/descriptions';

const showForIp = { resource: ['ip'] };
const showForAnalyze = { resource: ['ip'], operation: ['analyze'] };
const showForBatch = { resource: ['ip'], operation: ['batchAnalyze'] };
const showForGetBatch = { resource: ['ip'], operation: ['getBatch'] };
const showForAnalyzeOrBatch = { resource: ['ip'], operation: ['analyze', 'batchAnalyze'] };

export const ipDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showForIp },
		options: [
			{
				name: 'Analyze',
				value: 'analyze',
				action: 'Analyze an IP address',
				description:
					'Return connection type (VPN, proxy, Tor, cloud and more), geolocation, WHOIS, blocklist status and a risk score',
				routing: {
					request: {
						method: 'POST',
						url: '/insights/v1/ip/analyze',
					},
				},
			},
			{
				name: 'Batch Analyze',
				value: 'batchAnalyze',
				action: 'Submit a batch of IP addresses',
				description: 'Submit a list of IP addresses for asynchronous analysis and get a job ID',
				routing: {
					request: {
						method: 'POST',
						url: '/insights/v1/ip/batch',
					},
				},
			},
			{
				name: 'Get Batch',
				value: 'getBatch',
				action: 'Get an IP batch job',
				description: 'Get the status, progress and download links of an IP batch job',
				routing: {
					request: {
						method: 'GET',
						url: '=/insights/v1/ip/batch/{{ encodeURIComponent($parameter.jobId) }}',
					},
				},
			},
		],
		default: 'analyze',
	},
	{
		displayName: 'IP Address',
		name: 'ip',
		type: 'string',
		placeholder: '203.0.113.42',
		default: '',
		required: true,
		displayOptions: { show: showForAnalyze },
		description: 'The IPv4 or IPv6 address to analyze',
		routing: {
			send: {
				type: 'body',
				property: 'ip',
			},
		},
	},
	{
		displayName: 'IP Addresses',
		name: 'ips',
		type: 'string',
		typeOptions: { rows: 4 },
		default: '',
		required: true,
		displayOptions: { show: showForBatch },
		description:
			'IP addresses separated by commas or new lines, or an array mapped from a previous node',
		routing: {
			send: {
				type: 'body',
				property: 'ips',
				value: listValueExpression,
			},
		},
	},
	batchNameField(showForBatch),
	enableRiskReportField(
		showForAnalyzeOrBatch,
		'Whether to include the Explainable Risk Report: a score from 200 to 1000, a risk level and reason codes',
	),
	jobIdField(showForGetBatch, 'The job ID returned by the Batch Analyze operation'),
];
