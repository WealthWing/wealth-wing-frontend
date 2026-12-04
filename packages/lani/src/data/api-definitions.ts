import { components as aiComponents } from 'data/ai-api';
import { components, paths } from 'data/api';

type Components = components['schemas'];
type AIComponents = aiComponents['schemas'];

export type CreateJobRequest = Components['ProjectCreate'];
export type JobResponse = Components['ProjectResponse'];
export type CateoryResponse = Components['CategoryResponse'];
export type CategoryResponse = Components['CategoryResponse'];
export type CategorySpendingResponse = Components['CategorySpendingResponse'];
export type ProjectUpdateRequest = Components['ProjectUpdate'];
export type AccountResponse = Components['AccountResponse'];
export type AccountRequest = Components['AccountCreate'];
export type AccountType = Components['AccountTypeEnum'];
export type AccountUpdateRequest = Components['AccountUpdate'];
export type ImportFileCreateRequest = Components['ImportFileCreate'];
export type ImportFileCreateResponse = Components['ImportFileResponse'];
export type ImportFileCompleteRequest = Components['ImportCompleteRequest'];
export type AccountOption = Components['AccountOptionResponse'];
export type ImportsRequestParams = paths['/import/imports']['get']['parameters']['query'];
export type ImportFileResponse = Components['ImportFileResponse'];
export type ImportFileListItem = Components['ImportFileListItem'];
export type ImportJobStatus = Components['ImportJobStatus'];
export type UserResponse = Components['UserResponse'];
export type TransactionLedgerSummaryResponse = Components['TransactionLedgerSummaryResponse'];
export type TransactionLedgerSummaryRequest =
	paths['/transaction/ledger-summary']['get']['parameters']['query'];
export type TransactionSummaryResponse = Components['TransactionSummaryResponse'];
export type TransactionSummaryRequest = NonNullable<
	paths['/transaction/summary']['get']['parameters']['query']
>;
export type TransactionsAllResponse = Components['TransactionsAllResponse'];
export type TransactionResponse = Components['TransactionResponse'];
export type TransactionsByNameRequest = Omit<
	paths['/transaction/by-name']['get']['parameters']['query'],
	'filter_by_inputs'
>;
export type TransactionsByNameResponse = Components['TransactionsByNameResponse'];
export type TransactionsAllRequest = Components['TransactionsAllRequest'] &
	Omit<
		paths['/transaction/all']['get']['parameters']['query'],
		'transaction_filters' | 'filter_by_inputs'
	>;
export type WingAgentResponse = AIComponents['WingAgentResponse'];
export type WingAgentRequest = AIComponents['WingAgentRequest'];
