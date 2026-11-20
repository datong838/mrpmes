
void FUN_0089db68(int param_1)

{
  undefined4 uVar1;
  undefined1 *puVar2;
  char cVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_2c;
  undefined1 *puStack_28;
  undefined1 *puStack_24;
  undefined4 local_1c;
  undefined1 local_18;
  undefined4 local_14;
  undefined1 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_24 = &stack0xfffffffc;
  local_8 = 0;
  puStack_28 = &LAB_0089dc00;
  uStack_2c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_2c;
  uVar1 = *(undefined4 *)(param_1 + 0x4bc);
  cVar3 = FUN_008895a0(*(undefined4 *)PTR_DAT_00a7e104,&local_8,&local_c);
  if (cVar3 != '\0') {
    *(undefined4 *)(param_1 + 0x4c8) = local_c;
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x374),local_8);
    FUN_004f1468(*(undefined4 *)(param_1 + 0x4a0));
    local_1c = local_8;
    local_18 = 0xb;
    local_14 = local_c;
    local_10 = 0;
    FUN_004c1da8(*(undefined4 *)(param_1 + 0x4a0),&local_1c,1);
  }
  puVar2 = puStack_28;
  *in_FS_OFFSET = uVar1;
  puStack_28 = &LAB_0089dc07;
  uStack_2c = 0x89dbff;
  FUN_00404894(&local_8,uVar1,puVar2);
  return;
}

