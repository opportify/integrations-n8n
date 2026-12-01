import type {
	IDataObject,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	INodeProperties,
} from 'n8n-workflow';

const showForFraud = { resource: ['fraudProtection'] };
const showForAnalyze = { resource: ['fraudProtection'], operation: ['analyze'] };

function bodyField(
	displayName: string,
	name: string,
	description: string,
	placeholder = '',
): INodeProperties {
	return {
		displayName,
		name,
		type: 'string',
		default: '',
		placeholder,
		description,
		routing: {
			send: {
				type: 'body',
				property: name,
			},
		},
	};
}

const trimmedOrUndefined =
	'={{ typeof $value === "string" && $value.trim() !== "" ? $value.trim() : undefined }}';

function trimmedBodyField(
	displayName: string,
	name: string,
	description: string,
	placeholder: string,
): INodeProperties {
	return {
		...bodyField(displayName, name, description, placeholder),
		routing: {
			send: {
				type: 'body',
				property: name,
				value: trimmedOrUndefined,
			},
		},
	};
}

const isFilled = (value: unknown): boolean => typeof value === 'string' && value.trim() !== '';

/**
 * The API validates the browser token only together with the form UUID and the origin
 * hostname. Keep the token and the form UUID only when all three are present, so a partial
 * set is never sent. The origin is kept on its own: it describes where the form was submitted.
 */
export function applyBrowserTokenRule(body: IDataObject): IDataObject {
	const complete =
		isFilled(body.opportifyToken) && isFilled(body.opportifyFormUUID) && isFilled(body.origin);
	if (complete) return body;
	const rest = { ...body };
	delete rest.opportifyToken;
	delete rest.opportifyFormUUID;
	return rest;
}

async function browserTokenPreSend(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const body = requestOptions.body;
	if (body && typeof body === 'object' && !Array.isArray(body)) {
		requestOptions.body = applyBrowserTokenRule(body as IDataObject);
	}
	return requestOptions;
}

export const fraudProtectionDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: showForFraud },
		options: [
			{
				name: 'Analyze Submission',
				value: 'analyze',
				action: 'Analyze a form submission',
				description:
					'Score a sign-up, lead or contact form submission across email, IP, content, velocity and geographic signals. Returns an advisory risk score from 200 to 1000, a risk level and reason codes.',
				routing: {
					request: {
						method: 'POST',
						url: '/intel/v1/fraud/analyze',
					},
					send: {
						preSend: [browserTokenPreSend],
					},
				},
			},
		],
		default: 'analyze',
	},
	{
		displayName:
			'Each analysis is recorded in your Opportify account, counts toward velocity checks and can trigger the webhooks and notifications you configured in Opportify',
		name: 'recordedNotice',
		type: 'notice',
		default: '',
		displayOptions: { show: showForAnalyze },
	},
	{
		displayName: 'Email',
		name: 'email',
		type: 'string',
		placeholder: 'name@email.com',
		default: '',
		displayOptions: { show: showForAnalyze },
		description: 'Email address of the submission. Provide at least an email or a user IP.',
		routing: {
			send: {
				type: 'body',
				property: 'email',
				value: '={{ $value || undefined }}',
			},
		},
	},
	{
		displayName: 'User IP',
		name: 'userIp',
		type: 'string',
		placeholder: '203.0.113.42',
		default: '',
		displayOptions: { show: showForAnalyze },
		description:
			'IPv4 or IPv6 address of the person who submitted the form. Provide at least an email or a user IP.',
		routing: {
			send: {
				type: 'body',
				property: 'userIp',
				value: '={{ $value || undefined }}',
			},
		},
	},
	{
		displayName: 'Submission Type',
		name: 'submissionType',
		type: 'options',
		default: 'leadCapture',
		displayOptions: { show: showForAnalyze },
		description:
			'The kind of form being analyzed. It can influence the assessment and is available for filtering in the Opportify dashboard.',
		options: [
			{ name: 'Checkout', value: 'checkout' },
			{ name: 'Contact Form', value: 'contactForm' },
			{ name: 'Lead Capture', value: 'leadCapture' },
			{ name: 'Login', value: 'login' },
			{ name: 'Registration', value: 'registration' },
			{ name: 'Sign Up', value: 'signup' },
			{ name: 'Subscription', value: 'subscription' },
			{ name: 'Support', value: 'support' },
			{ name: 'Trial', value: 'trial' },
		],
		routing: {
			send: {
				type: 'body',
				property: 'submissionType',
			},
		},
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: showForAnalyze },
		options: [
			bodyField('Address Line 1', 'address1', 'Primary street address'),
			bodyField('Address Line 2', 'address2', 'Apartment, suite or unit number'),
			bodyField('City', 'city', 'City of the submitter'),
			bodyField(
				'Company Name',
				'companyName',
				'Company or organization name provided by the submitter',
			),
			bodyField('Country', 'country', 'ISO 3166-1 alpha-2 country code', 'US'),
			bodyField('First Name', 'firstName', 'First name of the submitter'),
			{
				displayName: 'Form Data (JSON)',
				name: 'formData',
				type: 'json',
				default: '{}',
				description:
					"Additional form fields as a flat JSON object of string values, used for content analysis. Up to 20 keys, keys up to 100 characters, values up to 512 characters. Reserved keys carry the visitor's request context: <code>user_agent</code>, <code>accept_language</code>, <code>referer</code> (scheme, host and path only), <code>sec_ch_ua</code>, <code>sec_ch_ua_platform</code> and <code>sec_ch_ua_mobile</code>. Map them from the visitor's HTTP request headers, not from n8n's own requests, and leave out any that are empty. <a href='https://www.opportify.ai/docs/fraud-protection/api-request-context' target='_blank'>Learn more</a>.",
				routing: {
					send: {
						type: 'body',
						property: 'formData',
						value: '={{ typeof $value === "string" ? JSON.parse($value) : $value }}',
					},
				},
			},
			trimmedBodyField(
				'Form UUID',
				'opportifyFormUUID',
				'Value of the hidden <code>opportifyFormUUID</code> input that the Opportify script adds to the form. Send it together with Opportify Token and Origin Hostname: the token and form UUID are left out unless all three are set.',
				'f47ac10b-58cc-4372-a567-0e02b2c3d479',
			),
			bodyField('Full Name', 'fullName', 'Full name when first and last names are not split'),
			bodyField('Last Name', 'lastName', 'Last name of the submitter'),
			{
				displayName: 'Message',
				name: 'message',
				type: 'string',
				typeOptions: { rows: 4 },
				default: '',
				description: 'Free-text message body of the submission',
				routing: {
					send: {
						type: 'body',
						property: 'message',
					},
				},
			},
			trimmedBodyField(
				'Opportify Token',
				'opportifyToken',
				'Value of the hidden <code>opportifyToken</code> input that the Opportify script adds to the form. It carries the browser session signals. Send it together with Form UUID and Origin Hostname: the token and form UUID are left out unless all three are set. This is not your API key.',
				'opptok_v1...',
			),
			trimmedBodyField(
				'Origin Hostname',
				'origin',
				'Hostname of the page where the form was submitted, without protocol, path or port. Required with Opportify Token and Form UUID.',
				'www.example.com',
			),
			bodyField('Phone', 'phone1', 'Primary phone number in E.164 format', '+14155551234'),
			bodyField('Phone 2', 'phone2', 'Secondary phone number in E.164 format'),
			bodyField('Postal Code', 'postalCode', 'Postal or ZIP code'),
			bodyField('Region', 'region', 'State, province or region code'),
			bodyField('Subject', 'subject', 'Subject line of a contact or support form'),
			bodyField('Username', 'username', 'Requested username or handle'),
			bodyField('Website', 'website', 'Website URL provided by the submitter'),
		],
	},
];
