
void chooseKhBtnClick(int param_1)

{
  char cVar1;
  undefined *puVar2;
  undefined4 *in_FS_OFFSET;
  bool bVar3;
  undefined4 in_stack_ffffffb0;
  undefined4 in_stack_ffffffb8;
  undefined *puVar4;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_2c = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  puStack_30 = &UNK_00a52dd7;
  uStack_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_34;
  puVar2 = (undefined *)FUN_0053f0d8(*(undefined4 *)(param_1 + 0x368));
  puVar4 = &UNK_00a52ce2;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_8,&uStack_14,&uStack_10,&uStack_c,
                       &UNK_00a52dec);
  bVar3 = cVar1 == '\0';
  if (!bVar3) {
    FUN_00404c90(uStack_14,&UNK_00a52df8);
    if (!bVar3) {
      FUN_00404c90(uStack_14,&UNK_00a52e04);
      if (!bVar3) {
        FUN_00404c90(uStack_14,"HTE-BOM");
        if (!bVar3) {
          FUN_00404c90(uStack_14,&UNK_00a52e24);
          if (!bVar3) {
            FUN_00404c90(uStack_14,&UNK_00a52e34);
            if (!bVar3) {
              puVar4 = &UNK_00a52d48;
              FUN_005ba5fc(*(undefined4 *)PTR_DAT_00a7ddec,&UNK_00a52e44,0);
              goto code_r0x00a52da4;
            }
          }
        }
      }
    }
    puVar4 = puVar2;
    FUN_00404b98(&uStack_1c,&UNK_00a52e70,uStack_8,puVar2);
    FUN_00405134(&uStack_18,uStack_1c);
    in_stack_ffffffb8 = uStack_18;
    FUN_0053e5c8(*(undefined4 *)(param_1 + 0x368),3,1);
    FUN_00405134(&uStack_20,uStack_14);
    in_stack_ffffffb0 = uStack_20;
    FUN_0053fc00(*(undefined4 *)(param_1 + 0x368),3,1,uStack_20,puVar2);
  }
code_r0x00a52da4:
  *in_FS_OFFSET = in_stack_ffffffb0;
  FUN_00404fb0(&uStack_20,in_stack_ffffffb0,in_stack_ffffffb8,&UNK_00a52dde,puVar4);
  FUN_00404894(&uStack_1c);
  FUN_00404fb0(&uStack_18);
  FUN_004048b8(&uStack_14,4);
  return;
}

