<template>
<component :is="_renderFtpTypeProfile"/>
</template>
<script lang="jsx" setup>
// import {DataTable} from "@amix/components"


import FtpTypeDetailInfo from './FtpTypeDetailInfo.vue';
import {truncateString} from "@/utils/functions";

let _this  = getCurrentInstance().proxy

const formReady = (volist) => {
    _this.volist = volist;
    if(_this.$cache.getUser().accountType=='Administrator'){
        _this.volist.addButton([
        {
            name: '新增',
            type: 'primary',
            onClick: add
        },
        {
            name: '修改',
            type: 'primary',
            onClick: modify
        },
        {
            name: '删除',
            type: 'primary',
            onClick: remove
        },
        {
            name: '导出Excel',
            type: 'primary',
            onClick: exportExcel
        },
    ])
    }
    ['orgId','businessCategory','businessSubcategory','businessDetail','administrativeLevel'].map(i=>{
      _this.volist.setColumnTemplate(i,(value, record,index) => {
        if(!value){
          return '--';
        }
        let {truncatedStr,showTooltip} = truncateString(value)
        if(showTooltip){
          return (<Tooltip title={value}><span>{truncatedStr}</span></Tooltip>)
        }
        return <span>{value}</span>
      })
    })
    
}

const add = () => {

    _this.$openModal(<FtpTypeDetailInfo />, {
        defaultButton: true,
        title: 'FTP类型配置',
        onOk: (modal, compnent, btn) => {
            compnent.save((error, res) => {
                if (!error) {
                    modal.close();
                    _this.volist.refresh();
                }
                btn.setLoading(false);
            });
        }
    })

}

const modify = () => {
    const row = _this.volist.getSelectedRow();
    if (!row ) {
        _this.$Message.error("请选择一条记录");
        return;
    }
    _this.$openModal(<FtpTypeDetailInfo ftpTypeId = {row['ftpTypeId']}/>, {
        defaultButton: true,
        title: 'FTP类型配置',
        onOk: (modal, compnent, btn) => {
            compnent.save((error, res) => {
                if (!error) {
                    modal.close();
                    _this.volist.refresh();
                }
                btn.setLoading(false);
            });
            
        }
    })

}

const remove = () => {
    const row = _this.volist.getSelectedRow();
    if (!row ) {
        _this.$Message.error("请选择一条记录");
        return;
    }
    _this.volist.deleteRow(row)
        .then(() => {
            _this.volist.refresh();
        });
}

const exportExcel = () => {
    _this.volist.exportExcel(true, 'FTP类型配置');
}

const _renderFtpTypeProfile = () => {
    return (
        <DataTable
          dataFormId="configuration-FtpCatalogList"
          formReady={formReady}
          autoScroll={true}
      />
    )
}
</script>