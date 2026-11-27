import type { INodeProperties } from 'n8n-workflow';

/**
 * Turns a comma- or newline-separated string, or an array mapped from a previous node,
 * into a clean array of non-empty strings for batch requests.
 */
export const listValueExpression =
	'={{ (Array.isArray($value) ? $value : String($value).split(/[\\n,]/)).map((v) => String(v).trim()).filter((v) => v.length > 0) }}';

export function enableRiskReportField(
	show: Record<string, string[]>,
	description: string,
): INodeProperties {
	return {
		displayName: 'Include Risk Report',
		name: 'enableAI',
		type: 'boolean',
		default: true,
		displayOptions: { show },
		description,
		routing: {
			send: {
				type: 'body',
				property: 'enableAI',
			},
		},
	};
}

export function batchNameField(show: Record<string, string[]>): INodeProperties {
	return {
		displayName: 'Job Name',
		name: 'name',
		type: 'string',
		default: '',
		displayOptions: { show },
		description: 'Optional name for the batch job, for your own reference',
		routing: {
			send: {
				type: 'body',
				property: 'name',
				value: '={{ $value || undefined }}',
			},
		},
	};
}

export function jobIdField(show: Record<string, string[]>, description: string): INodeProperties {
	return {
		displayName: 'Job ID',
		name: 'jobId',
		type: 'string',
		default: '',
		required: true,
		displayOptions: { show },
		description,
	};
}
