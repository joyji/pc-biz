<template>
    <component :is="_render"/>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components";

import AccountList from "./AccountList.vue";

let _this  = getCurrentInstance().proxy;
const AccountListRef = ref();

const props = defineProps({
  lessorId: String
})

const formReady = (voinfo) => {
    _this.voinfo = voinfo;
}

const getLessorName = () => {
    return _this.voinfo.getValue('lessorName');
}

const save = (cb) => {
    const data = _this.voinfo.getData();
    _this.voinfo.saveData((error, value) => {
        cb && cb(error, value);
    },{
        ...data,
        accountList: AccountListRef.value.getData()
    })
}

defineExpose({
    save
})

const _render = () => {
    return (
        <div>
            <DetailInfo
                dataFormId='configuration-LesssorDetailInfo'
                params={{lessorId: props.lessorId}}
                formReady={formReady}
            />
            <div style={{margin: '20px'}}>
                <Fieldset legend="账户信息">
                    <AccountList ref = {AccountListRef} lessorId={props.lessorId} getLessorName = {getLessorName}/>
                </Fieldset>
            </div>
        </div>
)
}

</script>