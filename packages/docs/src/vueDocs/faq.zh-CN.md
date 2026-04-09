# 常见问题

以下整理了一些常见的问题，在提问之前建议找找有没有类似的问题。

### defineProp type 有哪些类型？
String Number Boolean Array Object Date Function Symbol

### className不生效

Vue版本需要用class而不是className

### onMouseEnter、onMouseLeave、onDragStart、onDragEnd事件无法触发 

在Vue中 应写为 onMouseenter、onMouseleave、onDragstart、onDragend

### props.xxx取不到值

所有的props都需要在defineProps定义

### width: 200 不生效

vue版本中需要修改为width: '200px'

### delete方法、export方法报错
delete、export是关键字，不允许方法命名为delete、export，建议修改为deleteFn、exportFn

### Js文件中有使用jsx语法时需要改成jsx文件

### ReactDOMServer.renderToString应该如何修改？
使用vue h函数实现

### React context在Vue版本应该如何实现？
Vue版本没有context语法，可以使用provide/inject语法实现
在父组件中
```
provide('selectedKeys', state.selectedKeys);
```
在子组件中
```javascript
inject('selectedKeys', state.selectedKeys);
```
### _this.$Modal.confirm content传入组件无法获取到ref

```javascript
_this.$Modal.confirm({
    width: "700px",
    title: langData.base.app.customer.addCorporateCustomers,
    content: <EnterpriseDetector ref={DetectorRef} />,
    okText: langData.base.appframe.common.ok,
    cancelText: langData.base.appframe.common.cancel
})
```

应改为使用h函数渲染

```javascript
_this.$Modal.confirm({
    width: "700px",
    title: langData.base.app.customer.addCorporateCustomers,
    content:() => h(EnterpriseDetector, { ref: DetectorRef }),
    okText: langData.base.appframe.common.ok,
    cancelText: langData.base.appframe.common.cancel
})
```
