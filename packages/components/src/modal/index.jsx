import { ConfigProvider, Modal } from 'ant-design-vue'
import RoModal from './modal.vue'
import './style/index.less';
import { getMainColor } from '../../utils/color';
import { getComponentLangData } from '../../utils/lang';
import { GlobalConfig } from '../components';
import { cache } from '@amix/tools';


const modelRender = ({originVNode}) => {
	const mainColor = getMainColor()
	const config = cache.getCache('configProperties') || {}
	return <GlobalConfig config={config}>
		<ConfigProvider theme={{token: {colorPrimary: mainColor, borderRadius: 2}}}>{originVNode}</ConfigProvider>
	</GlobalConfig>
}

const getModalParams = (param) => {
	const params = {
		okText: getComponentLangData().ok,
		cancelText: getComponentLangData().cancel,
		...param,
		class:`modalMethod ${param.className}`,
		modalRender: modelRender,
		cancelButtonProps:{type:'back'}
	}
	return params;
}

const confirm = Modal.confirm;
RoModal.confirm = (param) => {
	return confirm(getModalParams(param));
};
const info = Modal.info;
RoModal.info = (param) => {
	return info(getModalParams(param));
};
const error = Modal.error;
RoModal.error = (param) => {
	return error(getModalParams(param));
};
const warning = Modal.warning;
RoModal.warning = (param) => {
	return warning(getModalParams(param));
};
const success = Modal.success;
RoModal.success = (param) => {
	return success(getModalParams(param));
};
export default RoModal;
