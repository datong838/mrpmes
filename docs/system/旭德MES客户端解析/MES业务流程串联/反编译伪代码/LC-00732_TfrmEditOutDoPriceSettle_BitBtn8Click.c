
void FUN_009f5e88(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  undefined4 *puVar2;
  int iVar3;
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
  puStack_1c = &LAB_009f5eef;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  iVar3 = param_1 + 0x41c;
  puVar2 = &local_10;
  cVar1 = FUN_005ad5a8(*(undefined4 *)PTR_DAT_00a7dcf8,0,&local_8,puVar2,&local_c);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 1000),local_8);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&local_c,2,iVar3,&LAB_009f5ef6);
  return;
}

