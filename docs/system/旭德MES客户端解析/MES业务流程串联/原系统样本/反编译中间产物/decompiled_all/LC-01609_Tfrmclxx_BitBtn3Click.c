
void FUN_008b83e8(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  undefined4 *puVar2;
  undefined1 *puVar3;
  int iStack_24;
  undefined1 *puStack_20;
  undefined1 *puStack_1c;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_1c = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  puStack_20 = &LAB_008b846c;
  iStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_24;
  puVar3 = &LAB_008b8480;
  puVar2 = &local_10;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&local_8,param_1 + 0x434,puVar2,&local_c);
  if (cVar1 != '\0') {
    FUN_004095b4(local_8,&local_14);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x40c),local_14);
    (**(code **)(**(int **)(param_1 + 0x420) + 200))(*(int **)(param_1 + 0x420),1);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&local_14,4,puVar3,&LAB_008b8473);
  return;
}

