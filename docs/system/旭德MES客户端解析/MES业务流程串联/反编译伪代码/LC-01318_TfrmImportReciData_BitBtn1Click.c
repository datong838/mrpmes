
void FUN_009be5a8(int param_1)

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
  puStack_1c = &LAB_009be611;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  puVar3 = &LAB_009be628;
  puVar2 = &local_10;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&local_8,param_1 + 0x360,puVar2,&local_c);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x348),local_8);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&local_10,3,puVar3,&LAB_009be618);
  return;
}

