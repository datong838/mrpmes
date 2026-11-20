
void FUN_00a20590(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  undefined4 *puVar2;
  undefined4 uVar3;
  int iStack_20;
  undefined1 *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  puStack_1c = &LAB_00a20606;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  uVar3 = 0;
  puVar2 = &local_10;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&local_8,param_1 + 0x3a4,puVar2,&local_c);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x348),local_8);
    (**(code **)(**(int **)(param_1 + 0x344) + 200))(*(int **)(param_1 + 0x344),1);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&local_10,3,uVar3,&LAB_00a2060d);
  return;
}

