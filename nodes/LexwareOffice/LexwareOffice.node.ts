import {
  IDataObject,
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  NodeOperationError,
} from 'n8n-workflow';

export class LexwareOffice implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Lexware Office (lexoffice)',
    name: 'lexwareOffice',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
    description: 'Read profile, contacts, invoices, vouchers, and voucher lists from Lexware Office / lexoffice.',
    defaults: {
      name: 'Lexware Office',
    },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [
      {
        name: 'lexwareOfficeApi',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Resource',
        name: 'resource',
        type: 'options',
        noDataExpression: true,
        options: [
          { name: 'Profile', value: 'profile' },
          { name: 'Contact', value: 'contact' },
          { name: 'Invoice', value: 'invoice' },
          { name: 'Voucher', value: 'voucher' },
          { name: 'Voucher List', value: 'voucherlist' },
        ],
        default: 'profile',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['profile'] } },
        options: [{ name: 'Get', value: 'get', action: 'Get profile' }],
        default: 'get',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['contact'] } },
        options: [
          { name: 'Get', value: 'get', action: 'Get a contact' },
          { name: 'List', value: 'list', action: 'List contacts' },
        ],
        default: 'list',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['invoice'] } },
        options: [{ name: 'Get', value: 'get', action: 'Get an invoice' }],
        default: 'get',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['voucher'] } },
        options: [{ name: 'Get', value: 'get', action: 'Get a voucher' }],
        default: 'get',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['voucherlist'] } },
        options: [{ name: 'List', value: 'list', action: 'List vouchers' }],
        default: 'list',
      },
      {
        displayName: 'Resource ID',
        name: 'resourceId',
        type: 'string',
        required: true,
        default: '',
        displayOptions: {
          show: {
            resource: ['contact', 'invoice', 'voucher'],
            operation: ['get'],
          },
        },
        description: 'UUID of the contact, invoice, or voucher.',
      },
      {
        displayName: 'Voucher Type',
        name: 'voucherType',
        type: 'string',
        default: 'invoice',
        displayOptions: {
          show: { resource: ['voucherlist'], operation: ['list'] },
        },
        description: 'Comma-separated types (e.g. invoice,creditnote,salesinvoice,purchaseinvoice).',
      },
      {
        displayName: 'Voucher Status',
        name: 'voucherStatus',
        type: 'string',
        default: 'open,paid',
        displayOptions: {
          show: { resource: ['voucherlist'], operation: ['list'] },
        },
        description: 'Comma-separated statuses (e.g. draft,open,paid,overdue).',
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const creds = await this.getCredentials('lexwareOfficeApi');
    const baseUrl = String(creds.baseUrl || 'https://api.lexoffice.io/v1').replace(/\/+$/, '');

    for (let i = 0; i < items.length; i++) {
      const resource = this.getNodeParameter('resource', i) as string;
      const operation = this.getNodeParameter('operation', i) as string;

      let endpoint = '/profile';
      const qs: IDataObject = {};

      if (resource === 'profile' && operation === 'get') {
        endpoint = '/profile';
      } else if (resource === 'contact' && operation === 'list') {
        endpoint = '/contacts';
      } else if (resource === 'contact' && operation === 'get') {
        const id = this.getNodeParameter('resourceId', i) as string;
        endpoint = `/contacts/${encodeURIComponent(id)}`;
      } else if (resource === 'invoice' && operation === 'get') {
        const id = this.getNodeParameter('resourceId', i) as string;
        endpoint = `/invoices/${encodeURIComponent(id)}`;
      } else if (resource === 'voucher' && operation === 'get') {
        const id = this.getNodeParameter('resourceId', i) as string;
        endpoint = `/vouchers/${encodeURIComponent(id)}`;
      } else if (resource === 'voucherlist' && operation === 'list') {
        endpoint = '/voucherlist';
        qs.voucherType = this.getNodeParameter('voucherType', i) as string;
        qs.voucherStatus = this.getNodeParameter('voucherStatus', i) as string;
      } else {
        throw new NodeOperationError(
          this.getNode(),
          `Unsupported operation: ${resource}.${operation}`,
          { itemIndex: i },
        );
      }

      const response = await this.helpers.httpRequestWithAuthentication.call(
        this,
        'lexwareOfficeApi',
        {
          method: 'GET',
          url: `${baseUrl}${endpoint}`,
          qs,
          json: true,
        },
      );

      returnData.push({
        json: response as IDataObject,
        pairedItem: { item: i },
      });
    }

    return [returnData];
  }
}
