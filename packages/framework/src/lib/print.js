import printJS from 'print-js';
import configApp from '../configApp'

import {Modal, PrintCom} from '@amix/components';

export const print = (param) => {
	const {
		openLoading, closeLoading, component, filter = [], filterClassNames
	} = param;
	const filterColumns = filter.concat(['buttonComponent', 'operation']);
	if (!component) {
		Modal.error({
			title: '操作失败',
			content: '打印失败，请传入打印组件'
		});
		return;
	}
	openLoading && openLoading('正在加载打印页面，请耐心等待...');

	const id = `ro-${Math.uuid()}`;
	const printDom = document.createElement('div');
	printDom.setAttribute('id', id);
	document.body.appendChild(printDom);

	const dataReady = ref(false);
	const renderReady = ref(false);

	const validateReady = () => {
		if (dataReady.value && renderReady.value) {
			setTimeout(() => {
				closeLoading && closeLoading();
				printJS({
					printable: id,
					type: 'html',
					documentTitle: 'Print Document',
					honorMarginPadding: true,
					style: '',
					scanStyles: false,
					targetStyle: '',
					font: '',
					showModal: false,
					onLoadingStart: null,
					onLoadingEnd: null,
					onPrintDialogClose: function () {
						// 打印对话框关闭时的回调
						document.body.removeChild(printDom);
						app.unmount()
					},
					onError: function () {
						// 打印出错时的回调
						document.body.removeChild(printDom);
						app.unmount()
					},
				});
			}, 760);
		}
	};

	const printComponent = {
		render() {
			return (
				<PrintCom
					filterColumns={filterColumns}
					callback={() => {
						dataReady.value = true;
						validateReady();
					}}
				>
					{component}
				</PrintCom>
			)
		}
	};

	const app = createApp(printComponent)
	configApp(app)
	app.mount(printDom, () => {
		renderReady.value = true
		validateReady()
	})
}
