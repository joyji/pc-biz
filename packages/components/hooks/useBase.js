import {getCurrentInstance} from 'vue'

function useBase() {
	const _this = getCurrentInstance().proxy
	return {
		_this
	}
}

export default useBase
