
void FUN_005ff8fc(int *param_1)

{
  undefined4 uVar1;
  char cVar2;
  int *in_FS_OFFSET;
  undefined4 *puVar3;
  undefined1 *puVar4;
  int iStack_28;
  undefined1 *puStack_24;
  undefined1 *puStack_20;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_20 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  puStack_24 = &LAB_005ff9b5;
  iStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_28;
  uVar1 = *(undefined4 *)(param_1[200] + 0x22c);
  puVar4 = &LAB_005ff9cc;
  puVar3 = &local_14;
  cVar2 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&local_8,&local_c,puVar3,&local_10);
  if (cVar2 != '\0') {
    FUN_0051ca38(param_1[200],1,uVar1,local_8);
    FUN_0051ca38(param_1[200],2,uVar1,local_c);
    FUN_0051a428(param_1[200],3);
    (**(code **)(*param_1 + 0x80))();
    (**(code **)(*(int *)param_1[200] + 0xc0))();
  }
  *in_FS_OFFSET = (int)puVar3;
  FUN_004048b8(&local_14,4,puVar4,&LAB_005ff9bc);
  return;
}

