
void FUN_00947ba4(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int *in_FS_OFFSET;
  undefined1 *puVar3;
  undefined1 *puStack_2c;
  undefined1 *puStack_28;
  undefined1 *puStack_24;
  undefined1 local_1c [12];
  undefined1 local_10 [4];
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_24 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  puStack_28 = &LAB_00947c28;
  puStack_2c = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_2c;
  puVar3 = local_1c;
  cVar2 = FUN_005a4464(*(undefined4 *)PTR_DAT_00a7db7c,&local_8,&local_c,puVar3,local_10);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x364),local_c);
    FUN_004048e8(param_1 + 0x3a0,local_8);
    (**(code **)(**(int **)(param_1 + 0x360) + 200))(*(int **)(param_1 + 0x360),1);
  }
  puVar1 = puStack_2c;
  *in_FS_OFFSET = (int)puVar3;
  puStack_2c = &LAB_00947c2f;
  FUN_004048b8(&local_c,2,puVar1);
  return;
}

