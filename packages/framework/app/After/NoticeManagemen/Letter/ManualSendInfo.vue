<template>
    <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { Message } from "@amix/components/src/index";

const _this = getCurrentInstance().proxy;
const props = defineProps(["basicInfoIdList", "reSend"]);
const manualSendContactList = ref({});
const manualSendBaseInfo = ref({});

const formReady = async (voInfo) => {
    _this.voInfo = voInfo;
};

const dataReady = (voInfo) => {
    _this.voInfo = voInfo;
    //_this.voInfo.setValue('sendChannel', '1,2,3,4');
};

const formReadyList = async (voList) => {
    _this.voList = voList;
};

const dataReadyList = (voList) => {
    _this.voList = voList;
};

// 保存
const sendMsg = (callback) => {
    let sendChannelList = [];
    const contactsList = [];
    // 发送通道
    const sendChannel = _this.voInfo.getValue('sendChannel');
    if (!sendChannel || sendChannel.length === 0) {
        Message.error('请选择需要发送的渠道');
        return;
    }
    sendChannelList = sendChannel.split(',');
    const contactList = _this.voList.getSelectedRows();
    if (contactList.length === 0) {
        Message.error('请选择联系人');
        return;
    }
    contactList.forEach(element => {
        contactsList.push({
            recipientId: element.recipientId,
            mobile: element.mobile,
            recipientName: element.recipientName,
            contactsEmail: element.contactsEmail,
            recipientUnitName: element.contactsEmail
        });
    });

    _this.$openLoading('发送中...', 2000);
    _this.$rest.post('/letters/manualSend', {
        basicInfoIdList: props.basicInfoIdList,
        sendChannelList: sendChannelList,
        contactsList: contactsList,
        reSend: props.reSend
    }, null, 'after').then(res => {
        _this.$closeLoading();
        callback && callback();
    }).catch(error => {
        _this.$closeLoading();
        callback && callback(error);
        console.log(error.Message);
    })
}

const render = () => {
    return (
        <div>
            <DetailInfo
                dataFormId="letters-ManualSendBaseInfo"
                formReady={formReady}
                dataReady={dataReady}
                contextPath="after"
                ref={manualSendBaseInfo}
                params={{ basicInfoId: props.basicInfoIdList[0] }}
            />
            <Fieldset legend={"联系人信息"} showArrow={true}>
                <DataTable
                    ref={manualSendContactList}
                    dataFormId="letters-ManualSendContactList"
                    params={{ basicInfoId: props.basicInfoIdList[0] }}
                    formReady={formReadyList}
                    dataReady={dataReadyList}
                    contextPath="after"
                    pageSize={10}
                    selectionType="multiple" />
            </Fieldset>
        </div>
    );
};

defineExpose({
    sendMsg
})
</script>