
void FUN_009fa578(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int *in_FS_OFFSET;
  undefined1 *puVar3;
  undefined1 *puStack_24;
  undefined1 *puStack_20;
  undefined1 *puStack_1c;
  undefined1 local_14 [8];
  undefined1 local_c [4];
  undefined4 local_8;
  
  puStack_1c = &stack0xfffffffc;
  local_8 = 0;
  puStack_20 = &LAB_009fa5e9;
  puStack_24 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_24;
  puVar3 = local_14;
  cVar2 = FUN_005a4464(*(undefined4 *)PTR_DAT_00a7db7c,param_1 + 0x3ec,&local_8,puVar3,local_c);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x340),local_8);
    (**(code **)(**(int **)(param_1 + 0x33c) + 200))(*(int **)(param_1 + 0x33c),1);
  }
  puVar1 = puStack_24;
  *in_FS_OFFSET = (int)puVar3;
  puStack_24 = &LAB_009fa5f0;
  FUN_00404894(&local_8,puVar3,puVar1);
  return;
}

