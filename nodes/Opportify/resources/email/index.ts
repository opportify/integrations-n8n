import type { INodeProperties } from 'n8n-workflow';
import {
	batchNameField,
	enableRiskReportField,
	jobIdField,
	listValueExpression,
} from '../../shared/descriptions';

const showForEmail = { resource: ['email'] };
const showForAnalyze = { resource: ['email'], operation: ['analyze'] };
const showForBatch = { resource: ['email'], operation: ['batchAnalyze'] };
const showForGetBatch = { resource: ['email'], operation: ['getBatch'] };
const showForAnalyzeOrBatch = { resource: ['email'], operation: ['analyze', 'batchAnalyze'] };

export const emailDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showForEmail },
		options: [
			{
				name: 'Analyze',
				value: 'analyze',
				action: 'Analyze an email address',
				description:
					'Validate an email address and return deliverability, provider, type and a risk score from 200 to 1000',
				routing: {
					request: {
						method: 'POST',
						url: '/insights/v1/email/analyze',
					},
				},
			},
			{
				name: 'Batch Analyze',
				value: 'batchAnalyze',
				action: 'Submit a batch of email addresses',
				description: 'Submit a list of email addresses for asynchronous analysis and get a job ID',
				routing: {
					request: {
						method: 'POST',
						url: '/insights/v1/email/batch',
					},
				},
			},
			{
				name: 'Get Batch',
				value: 'getBatch',
				action: 'Get an email batch job',
				description: 'Get the status, progress and download links of an email batch job',
				routing: {
					request: {
						method: 'GET',
						url: '=/insights/v1/email/batch/{{ encodeURIComponent($parameter.jobId) }}',
					},
				},
			},
		],
		default: 'analyze',
	},
	{
		displayName: 'Email',
		name: 'email',
		type: 'string',
		placeholder: 'name@email.com',
		default: '',
		required: true,
		displayOptions: { show: showForAnalyze },
		description: 'The email address to analyze (up to 320 characters)',
		routing: {
			send: {
				type: 'body',
				property: 'email',
			},
		},
	},
	{
		displayName: 'Emails',
		name: 'emails',
		type: 'string',
		typeOptions: { rows: 4 },
		default: '',
		required: true,
		displayOptions: { show: showForBatch },
		description:
			'Email addresses separated by commas or new lines, or an array mapped from a previous node',
		routing: {
			send: {
				type: 'body',
				property: 'emails',
				value: listValueExpression,
			},
		},
	},
	batchNameField(showForBatch),
	enableRiskReportField(
		showForAnalyzeOrBatch,
		'Whether to include the Explainable Risk Report: a score from 200 to 1000, a risk level and reason codes',
	),
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: showForAnalyzeOrBatch },
		options: [
			{
				displayName: 'Auto-Correct Typos',
				name: 'enableAutoCorrection',
				type: 'boolean',
				default: false,
				description:
					'Whether to analyze the corrected address when a well-known typo is detected with high confidence (for example gmial.com). The original input is returned in emailAutoCorrectedFrom.',
				routing: {
					send: {
						type: 'body',
						property: 'enableAutoCorrection',
					},
				},
			},
			{
				displayName: 'Include Domain Enrichment',
				name: 'enableDomainEnrichment',
				type: 'boolean',
				default: true,
				description:
					'Whether to include domain details such as registrar, domain age and MX records (single analysis only)',
				displayOptions: { show: { '/operation': ['analyze'] } },
				routing: {
					send: {
						type: 'body',
						property: 'enableDomainEnrichment',
					},
				},
			},
		],
	},
	jobIdField(showForGetBatch, 'The job ID returned by the Batch Analyze operation'),
];
