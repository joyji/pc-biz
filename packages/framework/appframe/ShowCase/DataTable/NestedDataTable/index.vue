<template>
  <component :is="_renderNestedDataTable"/>
</template>

<script lang="jsx" setup>
import {NestedDataTable} from "@amix/components"

const {proxy} = getCurrentInstance()
const _this = proxy
_this.voList = null

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([
    {
      name: '获取嵌套子表格所有选择数据',
      onClick: () => {
        console.log(_this.voList.getAllSelectedRows())
      },
      key: 'getAllSelectedRows'
    }
  ])
  _this.voList.setColFixed(['sortCode'],'right')
}

const _renderNestedDataTable = () => {
  return (
      <div style={{height: 'calc(100vh - 120px)', overflow: 'auto'}}>
        <NestedDataTable
            defaultSelectedRows={[{
              id: '0001',
              __key: '0001',
              name: '数据库管理员',
              __parentRowRecord: {
                id: 'yyluo',
                __key: 'yyluo',
                __parentRowRecord: {
                  id: '0001',
                  __key: '0001'
                }
              }
            }]}
            majorKey={'id'}
            selectionType={'multiple'}
            dataFormId={'system-OrgList'}
            formReady={formReady}
            sonDataForm={{
              majorKey: 'id',
              dataFormId: 'system-UserList',
              selectionType: 'multiple',
              getParamFunc: (parentRecord) => {
                return {
                  orgId: parentRecord.id
                }
              },
              sonDataForm: {
                dataFormId: 'system-SimpleRoleListForUserManage',
                majorKey: 'id',
                selectionType: 'multiple',
                getParamFunc: (parentRecord) => {
                  return {
                    userId: parentRecord.id
                  }
                },
                columnTemplate: {
                  name: (text, record, i) => {
                    return (
                        <span style={{color: 'blue'}}>{text}</span>
                    )
                  }
                }
              }
            }}
            canDrag={true}
        />
      </div>

  )
}
</script>

<style lang="less">

</style>
