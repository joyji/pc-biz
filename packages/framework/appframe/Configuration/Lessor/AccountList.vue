<template>
    <component :is="_render"/>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components";

const props = defineProps(
    {
        lessorId: String,
        getLessorName: Function,
        readonly: Boolean
    }
)

let _this  = getCurrentInstance().proxy;

const formReady = (volist) => {
    _this.volist = volist;
    if (!props.readonly) {
        volist.addButton([
            {
                name: '获取银行账户',
                type: 'primary',
                onClick: retrieveBankAccount
            },
            {
                name: '设置默认账户',
                type: 'primary',
                onClick: settingAccountPurpose
            }
        ])
    }

}

const getData = () => {
    return _this.volist.getData();
}

const retrieveBankAccount = () => {
    const lessorName = props.getLessorName && props.getLessorName();
    if (!lessorName) {
        _this.$Message.error("请先录入出租人名称");
        return;
    }
    _this.volist.invoke('retrieveBankAccount', {lessorName})
        .then(res => {
            if (!res || res.length === 0) {
                _this.$Message.info("未查询到【"+ lessorName + "】的账户信息")
                return;
            }
            _this.volist.setData(res);
        })

}

const settingAccountPurpose = () => {
    const selectedRow = _this.volist.getSelectedRow();
    if (!selectedRow) {
        _this.$Message.error('请选择一条记录');
        return;
    }

    _this.$openModal(<DetailInfo dataFormId="configuration-SettingAccountPurpose" formReady={
        (voinfo) => _this.voinfo = voinfo
    } />, {
        title: '设置默认账户',
        width: '20%',
        height: '20%',
        defaultButton: true,
        onOk: (modal, compnent, btn) => {
            const accountPurpose = _this.voinfo.getValue('accountPurpose');
            if (!accountPurpose) {
                _this.$Message.error('请选择账户用途');
                return;
            }
            const accountPurposelist = accountPurpose.split(",");

            const datasource = _this.volist.getData();
            _this.volist.setData(datasource.map(item => {
              let accountPurposeItem = item.accountPurpose;

              if (accountPurposeItem != null && accountPurposeItem !== "") {
                const PurposeItemlist = accountPurposeItem?.includes(",") ? accountPurposeItem.split(",") : [accountPurposeItem];

                for (var i = 0; i < accountPurposelist.length; i++) {
                  var Purpose = accountPurposelist[i];
                  for (var j = 0; j < PurposeItemlist.length; j++) {
                    var PurposeItem = PurposeItemlist[j];
                    if (PurposeItem === Purpose) {
                      if (PurposeItemlist.length > 1){
                        const tempArray = PurposeItemlist.remove(PurposeItem);
                        accountPurposeItem = tempArray[0]
                      } else {
                        accountPurposeItem = null;
                      }
                    }
                  }
                }
              }

              if (item.accountId === selectedRow.accountId) {
                accountPurposeItem = accountPurpose;
              }
              return {
                ...item,
                accountPurpose:accountPurposeItem
              }
            }))
            modal.close();
        }
    })
}

const _render = () => {
    return (
        <DataTable 
            dataFormId='configuration-LessorAccountList'
            params = {{lessorId: props.lessorId}}
            formReady= {formReady}
        />
    )
}

defineExpose({
    getData
})

</script>