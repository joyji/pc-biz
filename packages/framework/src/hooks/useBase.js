import {getCurrentInstance} from 'vue'

function useBase() {
	let _this = getCurrentInstance().proxy
	return {
		_this
	}
}

export default useBase
