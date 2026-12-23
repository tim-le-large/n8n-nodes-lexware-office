import {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class LexwareOfficeApi implements ICredentialType {
  name = 'lexwareOfficeApi';
  displayName = 'Lexware Office / lexoffice API';
  documentationUrl = 'https://developers.lexoffice.io/docs/';
  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
      description: 'Bearer API key from your Lexware Office / lexoffice account settings.',
    },
    {
      displayName: 'Base URL',
      name: 'baseUrl',
      type: 'string',
      default: 'https://api.lexoffice.io/v1',
      description: 'Default Lexware Office / lexoffice public API base URL.',
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        Authorization: '=Bearer {{$credentials.apiKey}}',
        Accept: 'application/json',
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: '={{$credentials.baseUrl}}',
      url: '/profile',
      method: 'GET',
    },
  };
}
