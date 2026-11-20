
void FUN_00a36a8c(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  undefined4 *puVar2;
  undefined1 *puVar3;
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
  puStack_1c = &LAB_00a36b05;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  puVar3 = &LAB_00a36b1c;
  puVar2 = &local_10;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&local_8,param_1 + 0x464,puVar2,&local_c);
  if (cVar1 != '\0') {
    (**(code **)(**(int **)(param_1 + 0x32c) + 200))(*(int **)(param_1 + 0x32c),1);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x330),local_8);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&local_10,3,puVar3,&LAB_00a36b0c);
  return;
}

