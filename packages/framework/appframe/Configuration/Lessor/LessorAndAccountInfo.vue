<template>
    <component :is="_render"/>
</template>
<script lang="jsx" setup>

import AccountList from "./AccountList.vue";

let _this  = getCurrentInstance().proxy;
const AccountListRef = ref();

const props = defineProps ({
    lessorId: String,
    readonly: Boolean
})

const formReady = (voinfo) => {
    _this.voinfo = voinfo;
    // voinfo.hiddenItemLabel('accountInfo',true)
    // voinfo.setItemTemplate('accountInfo', () => {
    //     return (
    //         <AccountList lessorId = {props.lessorId}/>
    //     )
    // })
}

const getLessorName = () => {
    return _this.voinfo.getValue('lessorName');
}

const save = (cb) => {
    const data = _this.voinfo.getData();
    _this.voinfo.saveData((error, value) => {
        cb && cb(error, value);
    }, {
        ...data,
        accountList: AccountListRef.value.getData()
    })
}



const _render = () => {
    return (
        <div>
            <DetailInfo 
                dataFormId = 'configuration-LesssorAndAccountDetailInfo'
                params = {{lessorId: props.lessorId}}
                formReady = {formReady}
                reading = {props.readonly}
            />
            <div style={{margin:'20px'}}>
                <Fieldset legend="账户信息">
                    <AccountList ref={AccountListRef} lessorId = {props.lessorId} getLessorName = {getLessorName} readonly = {props.readonly}/>
                </Fieldset>
            </div>
        </div>
    )
}

defineExpose({
    save
})

</script>