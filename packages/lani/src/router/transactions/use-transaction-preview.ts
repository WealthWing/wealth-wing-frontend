import { skipToken } from '@reduxjs/toolkit/query';
import type { TransactionResponse } from 'data/api-definitions';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useGetTransactionByIdQuery } from 'redux/transactions';
import {
	isTransactionPermissionError,
	transactionIdPattern
} from 'router/transactions/transactions-query';

const returnDepth = (state: unknown) => {
	if (!state || typeof state !== 'object' || !('transactionPreviewDepth' in state)) return 0;
	const depth = state.transactionPreviewDepth;
	return typeof depth === 'number' && Number.isSafeInteger(depth) && depth > 0 ? depth : 0;
};

export const useTransactionPreview = (rows: TransactionResponse[] | undefined) => {
	const [params, setParams] = useSearchParams();
	const location = useLocation();
	const navigate = useNavigate();
	const id = params.get('transaction') ?? '';
	const isOpen = transactionIdPattern.test(id);
	const showAll = params.get('history') === 'all';
	const depth = returnDepth(location.state);
	const row = isOpen ? rows?.find(({ uuid }) => uuid === id) : undefined;
	const detail = useGetTransactionByIdQuery(isOpen && !row ? id : skipToken);

	const open = (transaction: TransactionResponse) => {
		if (transaction.uuid === id && !showAll) return;
		const next = new URLSearchParams(params);
		next.set('transaction', transaction.uuid);
		next.delete('history');
		setParams(next, {
			replace: isOpen && !depth,
			state: { transactionPreviewDepth: depth || !isOpen ? depth + 1 : 0 }
		});
	};

	const openHistory = () => {
		const next = new URLSearchParams(params);
		next.set('history', 'all');
		setParams(next, {
			replace: !depth,
			state: { transactionPreviewDepth: depth ? depth + 1 : 0 }
		});
	};

	const showOverview = () => {
		if (depth > 1) {
			navigate(-1);
		} else {
			const next = new URLSearchParams(params);
			next.delete('history');
			setParams(next, { replace: true, state: location.state });
		}
	};

	const close = () => {
		if (depth) {
			navigate(-depth);
		} else {
			const next = new URLSearchParams(params);
			next.delete('transaction');
			next.delete('history');
			setParams(next, { replace: true });
		}
	};

	return {
		isOpen,
		showAll,
		transaction:
			row ?? (isTransactionPermissionError(detail.error) ? undefined : detail.currentData),
		detail,
		open,
		openHistory,
		showOverview,
		close
	};
};
