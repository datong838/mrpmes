
void FUN_0089dd38(int param_1)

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
  puStack_28 = &LAB_0089ddac;
  puStack_2c = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_2c;
  puVar3 = local_1c;
  cVar2 = FUN_005a4464(*(undefined4 *)PTR_DAT_00a7db7c,&local_c,&local_8,puVar3,local_10);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x44c),local_8);
    FUN_004048e8(param_1 + 0x4c4,local_c);
  }
  puVar1 = puStack_2c;
  *in_FS_OFFSET = (int)puVar3;
  puStack_2c = &LAB_0089ddb3;
  FUN_004048b8(&local_c,2,puVar1);
  return;
}

